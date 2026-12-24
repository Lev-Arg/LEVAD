import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import type { UserRole, UserDoc } from '../lib/firestoreService';

const FIRESTORE_AUTH_TIMEOUT_MS = 8000;
const EMAIL_FOR_SIGN_IN_KEY = 'levad.auth.emailForSignIn';
const CORPORATE_EMAIL_FOR_SIGN_IN_KEY = 'levelace.auth.emailForSignIn';

// LEVAD has no corporate-office backend; the Managing Director role is not
// provisioned through this deployment.
async function isConfiguredManagingDirectorEmail(_email: string): Promise<boolean> {
  return false;
}

async function isAuthorizedManagingDirector(_user: FirebaseUser): Promise<boolean> {
  return false;
}

function withAuthTimeout<T>(operation: Promise<T>, description: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`${description} timed out after ${FIRESTORE_AUTH_TIMEOUT_MS / 1000} seconds.`)),
      FIRESTORE_AUTH_TIMEOUT_MS,
    );
  });
  return Promise.race([operation, timeout]).finally(() => clearTimeout(timeoutId));
}

export type { UserRole };

export type PortalType = 'admin' | 'teachers' | 'peoples' | 'utility' | 'parents';
export type AuthDestination = PortalType | 'corporate';

export interface UserProfile extends UserDoc {}

export interface SchoolInfo {
  id: string;
  name: string;
  schoolCode: string;
  curriculum: string;
  address: string;
  phone: string;
  email: string;
}

export const getAllowedPortals = (role: UserRole): PortalType[] => {
  switch (role) {
    case 'PLATFORM_ADMIN':
    case 'HEAD_TEACHER':
      return ['admin', 'teachers', 'peoples', 'utility', 'parents'];
    case 'CLASS_TEACHER':
      return ['teachers', 'peoples'];
    case 'BURSAR':
      return ['utility', 'peoples'];
    case 'STOREKEEPER':
      return ['utility'];
    case 'SECURITY_OFFICER':
      return ['peoples', 'utility'];
    case 'PARENT':
      return ['parents'];
    default:
      return [];
  }
};

export const getDefaultPortal = (role: UserRole): PortalType => {
  switch (role) {
    case 'MANAGING_DIRECTOR':
      return 'admin';
    case 'PLATFORM_ADMIN':
    case 'HEAD_TEACHER':
      return 'admin';
    case 'CLASS_TEACHER':
      return 'teachers';
    case 'BURSAR':
    case 'STOREKEEPER':
      return 'utility';
    case 'SECURITY_OFFICER':
      return 'peoples';
    case 'PARENT':
      return 'parents';
    default:
      return 'admin';
  }
};

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: UserProfile | null;
  school: SchoolInfo;
  isAuthenticated: boolean;
  isLoading: boolean;
  activeRole: UserRole;
  isPlatformAdmin: boolean;
  activePortal: PortalType;
  allowedPortals: PortalType[];
  setActivePortal: (portal: PortalType) => void;
  onboardingError: string | null;
  clearOnboardingError: () => void;
  loginWithGoogle: (preferredPortal?: PortalType) => Promise<AuthDestination>;
  sendEmailSignInLink: (email: string, destination?: 'levad' | 'corporate') => Promise<void>;
  completeEmailSignInLink: (email: string, destination?: 'levad' | 'corporate') => Promise<AuthDestination>;
  logout: () => Promise<void>;
  assignUserRole: (
    targetUserId: string,
    newRole: UserRole,
    department?: string,
    status?: 'ACTIVE' | 'PENDING' | 'SUSPENDED'
  ) => Promise<void>;
  preProvisionStaff: (data: {
    email: string;
    fullName: string;
    role: UserRole;
    department: string;
    staffIdNumber: string;
    phone?: string;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const defaultSchool: SchoolInfo = {
  id: '',
  name: '',
  schoolCode: '',
  curriculum: '',
  address: '',
  phone: '',
  email: '',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const preferredPortalRef = useRef<PortalType | null>(null);
  const [activeRole, setActiveRole] = useState<UserRole>('PENDING_VERIFICATION');
  const [activePortal, setActivePortalState] = useState<PortalType>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#parent') {
      return 'parents';
    }
    return 'admin';
  });
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  const clearOnboardingError = () => {
    setOnboardingError(null);
  };

  const fetchOrCreateProfile = async (fbUser: FirebaseUser): Promise<UserProfile | null> => {
    if (await isAuthorizedManagingDirector(fbUser)) {
      const timestamp = new Date().toISOString();
      return {
        id: fbUser.uid,
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        fullName: fbUser.displayName || 'Managing Director',
        role: 'MANAGING_DIRECTOR',
        status: 'ACTIVE',
        department: 'Managing Director Office',
        staffIdNumber: 'LEVELACE-MD',
        phone: '',
        schoolId: '',
        createdAt: timestamp,
        assignedAt: timestamp,
        ...(fbUser.photoURL ? { avatarUrl: fbUser.photoURL } : {}),
      };
    }

    const [{ doc, getDoc, setDoc, collection, query, where, getDocs }, { db }] =
      await Promise.all([import('firebase/firestore'), import('../lib/firestore')]);
    const userDocRef = doc(db, 'users', fbUser.uid);

    // 1. Direct Lookup by UID
    try {
      const snap = await withAuthTimeout(getDoc(userDocRef), 'Account profile lookup');
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
    } catch (e) {
      console.error('[AuthContext] UID profile lookup failed:', e);
      if (
        typeof e === 'object' &&
        e !== null &&
        'code' in e &&
        e.code === 'permission-denied'
      ) {
        throw new Error(
          'Firestore denied the account profile read. Deploy this project’s firestore.rules to the (default) database in workspace-levad, then try again.',
        );
      }
      throw new Error(
        'Could not read the LEVAD account profile. Check the Firestore connection and database configuration, then try again.',
      );
    }

    // 2. Check if an administrator onboarded/pre-provisioned this user by email
    let preDoc: UserProfile | null = null;
    let preDocId: string | null = null;

    if (fbUser.email) {
      try {
        const q = query(collection(db, 'users'), where('email', '==', fbUser.email.toLowerCase().trim()));
        const matchingDocs = await withAuthTimeout(getDocs(q), 'Account onboarding lookup');
        if (!matchingDocs.empty) {
          preDoc = matchingDocs.docs[0].data() as UserProfile;
          preDocId = matchingDocs.docs[0].id;
        }
      } catch (err) {
        console.warn('[AuthContext] Onboarding lookup check skipped:', err);
      }
    }

    // 3. Strict Onboarding Policy: No Self-Registration Allowed
    if (!preDoc) {
      console.warn(`[RBAC] Access denied: User ${fbUser.email} has not been onboarded by an administrator.`);
      setOnboardingError(
        `Account (${fbUser.email}) has not been onboarded by the School Administration. Self-registration is strictly disabled under LEVAD security governance. Please contact your School Administrator or Headteacher to onboard your account.`
      );
      return null;
    }

    // 4. Resolve the pre-provisioned profile.
    const authoritativeRole: UserRole = preDoc.role;
    if (preDoc && preDocId && preDocId !== fbUser.uid) {
      return {
        ...preDoc,
        id: preDocId,
        uid: fbUser.uid,
        email: fbUser.email || preDoc.email,
        ...(fbUser.photoURL ? { avatarUrl: fbUser.photoURL } : {}),
      };
    }

    const syncedProfile: UserProfile = {
      id: fbUser.uid,
      uid: fbUser.uid,
      email: fbUser.email || '',
      fullName: preDoc?.fullName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Staff Member',
      role: authoritativeRole,
      status: 'ACTIVE',
      department: preDoc?.department || '',
      staffIdNumber: preDoc?.staffIdNumber || '',
      phone: preDoc?.phone || '',
      schoolId: preDoc?.schoolId || '',
      ...(fbUser.photoURL ? { avatarUrl: fbUser.photoURL } : {}),
      ...(preDoc?.assignedBy ? { assignedBy: preDoc.assignedBy } : {}),
      assignedAt: preDoc?.assignedAt || new Date().toISOString(),
      createdAt: preDoc?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await withAuthTimeout(
        setDoc(userDocRef, syncedProfile, { merge: true }),
        'Account profile synchronization',
      );
      const { firestoreService } = await import('../lib/firestoreService');
      void withAuthTimeout(
        firestoreService.audit.log(
          'USER_LOGIN_SYNCHRONIZED',
          'users',
          fbUser.uid,
          `User ${syncedProfile.fullName} (${syncedProfile.email}) active in role ${authoritativeRole}`
        ),
        'Login audit record',
      ).catch((error) => {
        console.error('[AuthContext] Login audit record failed:', error);
      });
    } catch (err) {
      console.error('[AuthContext] Could not synchronize user profile:', err);
      const reason = err instanceof Error ? err.message : String(err);
      throw new Error(`Could not save your account profile: ${reason}`);
    }

    return syncedProfile;
  };

  const profileRequestsRef = useRef(new Map<string, Promise<UserProfile | null>>());
  const fetchProfileOnce = (fbUser: FirebaseUser) => {
    const pending = profileRequestsRef.current.get(fbUser.uid);
    if (pending) return pending;

    const request = fetchOrCreateProfile(fbUser);
    profileRequestsRef.current.set(fbUser.uid, request);
    void request.then(
      () => profileRequestsRef.current.delete(fbUser.uid),
      () => profileRequestsRef.current.delete(fbUser.uid),
    );
    return request;
  };

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setUser(null);
      return;
    }
    const profile = await fetchProfileOnce(auth.currentUser);
    if (profile) {
      if (profile.status !== 'ACTIVE') {
        setUser(null);
        setActiveRole('PENDING_VERIFICATION');
        setOnboardingError('This account is not active. Contact a school administrator.');
        return;
      }
      setUser(profile);
      setActiveRole(profile.role);
      setActivePortalState(getDefaultPortal(profile.role));
    } else {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setIsLoading(true);
      setFirebaseUser(fbUser);
      try {
        if (fbUser) {
          const profile = await fetchProfileOnce(fbUser);
          if (profile) {
            if (profile.status !== 'ACTIVE') {
              setUser(null);
              setActiveRole('PENDING_VERIFICATION');
              setOnboardingError('This account is not active. Contact a school administrator.');
              return;
            }
            setUser(profile);
            setActiveRole(profile.role);
            const targetPortal = profile.role === 'MANAGING_DIRECTOR'
              ? 'admin'
              : preferredPortalRef.current ||
                (typeof window !== 'undefined' && window.location.hash === '#parent'
                  ? 'parents'
                  : getDefaultPortal(profile.role));
            if (
              profile.role !== 'MANAGING_DIRECTOR' &&
              !getAllowedPortals(profile.role).includes(targetPortal)
            ) {
              setUser(null);
              setActiveRole('PENDING_VERIFICATION');
              setOnboardingError(`This account does not have access to the ${targetPortal} portal.`);
              return;
            }
            preferredPortalRef.current = null;
            setActivePortalState(targetPortal);
            setOnboardingError(null);
          } else {
            setUser(null);
            setActiveRole('PENDING_VERIFICATION');
          }
        } else {
          setUser(null);
          setActiveRole('PENDING_VERIFICATION');
        }
      } catch (err) {
        console.error('[AuthContext] Error setting up user profile:', err);
        setUser(null);
        setActiveRole('PENDING_VERIFICATION');
        setOnboardingError(
          err instanceof Error
            ? err.message
            : 'We could not load your account profile. Check your connection and Firestore configuration, then try signing in again.',
        );
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (preferredPortal?: PortalType) => {
    setIsLoading(true);
    setOnboardingError(null);
    preferredPortalRef.current = preferredPortal ?? null;
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, googleProvider);
      const profile = await fetchProfileOnce(credential.user);
      if (!profile) {
        throw new Error(
          `Google sign-in succeeded, but ${credential.user.email || 'this account'} is not onboarded. Ask a school administrator to provision this account.`,
        );
      }

      if (profile.status !== 'ACTIVE') {
        throw new Error('This account is not active. Contact a school administrator.');
      }
      if (profile.role === 'PENDING_VERIFICATION') {
        throw new Error('Google sign-in succeeded, but this account has not been assigned a school role. Contact a school administrator.');
      }

      if (profile.role === 'MANAGING_DIRECTOR') {
        await signOut(auth);
        throw new Error('Use the passwordless company office sign-in to access the Managing Director workspace.');
      }
      const targetPortal = preferredPortal || getDefaultPortal(profile.role);
      if (!getAllowedPortals(profile.role).includes(targetPortal)) {
        throw new Error(`This account does not have access to the ${targetPortal} portal.`);
      }

      setFirebaseUser(credential.user);
      setUser(profile);
      setActiveRole(profile.role);
      setActivePortalState(targetPortal);
      setOnboardingError(null);
      preferredPortalRef.current = null;
      return targetPortal;
    } catch (err) {
      console.error('[AuthContext] Google Sign-in error:', err);
      preferredPortalRef.current = null;
      setIsLoading(false);
      throw err;
    }
  };

  const sendEmailSignInLink = async (email: string, destination: 'levad' | 'corporate' = 'levad') => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new Error('Enter your email address to receive a sign-in link.');
    }
    if (destination === 'corporate') {
      if (!(await isConfiguredManagingDirectorEmail(normalizedEmail))) {
        throw new Error('This address is not the configured Managing Director email.');
      }
    }

    const actionCodeSettings = {
      url: `${window.location.origin}${window.location.pathname}${destination === 'corporate' ? '#office' : ''}`,
      handleCodeInApp: true,
    };

    await sendSignInLinkToEmail(auth, normalizedEmail, actionCodeSettings);
    window.localStorage.setItem(
      destination === 'corporate' ? CORPORATE_EMAIL_FOR_SIGN_IN_KEY : EMAIL_FOR_SIGN_IN_KEY,
      normalizedEmail,
    );
  };

  const completeEmailSignInLink = async (
    email: string,
    destination: 'levad' | 'corporate' = 'levad',
  ): Promise<AuthDestination> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new Error('Enter the email address that received the sign-in link.');
    }
    if (destination === 'corporate') {
      if (!(await isConfiguredManagingDirectorEmail(normalizedEmail))) {
        throw new Error('This address is not the configured Managing Director email.');
      }
    }

    setIsLoading(true);
    setOnboardingError(null);
    try {
      const credential = await signInWithEmailLink(auth, normalizedEmail, window.location.href);
      const profile = await fetchProfileOnce(credential.user);
      if (!profile) {
        throw new Error(
          `Sign-in succeeded, but ${normalizedEmail} is not onboarded. Ask a school administrator to provision this account.`,
        );
      }
      if (profile.status !== 'ACTIVE') {
        throw new Error('This account is not active. Contact a school administrator.');
      }
      if (profile.role === 'PENDING_VERIFICATION') {
        throw new Error('This account has not been assigned a school role. Contact a school administrator.');
      }

      const isManagingDirector = profile.role === 'MANAGING_DIRECTOR';
      if (destination === 'corporate' && !isManagingDirector) {
        await signOut(auth);
        throw new Error('This email is not authorized for the Managing Director office.');
      }
      if (destination === 'levad' && isManagingDirector) {
        await signOut(auth);
        throw new Error('Use the company office sign-in to access the Managing Director workspace.');
      }
      const portal = isManagingDirector ? 'admin' : getDefaultPortal(profile.role);
      setFirebaseUser(credential.user);
      setUser(profile);
      setActiveRole(profile.role);
      setActivePortalState(portal);
      setOnboardingError(null);
      window.localStorage.removeItem(
        destination === 'corporate' ? CORPORATE_EMAIL_FOR_SIGN_IN_KEY : EMAIL_FOR_SIGN_IN_KEY,
      );
      window.history.replaceState(
        {},
        document.title,
        `${window.location.pathname}${window.location.hash}`,
      );
      return isManagingDirector ? 'corporate' : portal;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[AuthContext] Email link sign-in failed:', error);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
      setOnboardingError(null);
    } catch (err) {
      console.error('[AuthContext] Sign out error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const isPlatformAdmin =
    user?.role === 'PLATFORM_ADMIN';

  const allowedPortals = getAllowedPortals(activeRole);

  const setActivePortal = (portal: PortalType) => {
    if (allowedPortals.includes(portal) || isPlatformAdmin) {
      setActivePortalState(portal);
    } else {
      console.warn(`[RBAC] Access denied: Role ${activeRole} is not authorized for ${portal} portal.`);
    }
  };

  const assignUserRole = async (
    targetUserId: string,
    newRole: UserRole,
    department?: string,
    status?: 'ACTIVE' | 'PENDING' | 'SUSPENDED'
  ) => {
    if (!isPlatformAdmin) {
      throw new Error('Unauthorized: Only Platform Administrators can modify user roles.');
    }
    const { firestoreService } = await import('../lib/firestoreService');
    await firestoreService.users.assignRole(targetUserId, newRole, department, status);
    if (user && targetUserId === user.id) {
      setUser({ ...user, role: newRole, department: department || user.department, status: status || user.status });
      setActiveRole(newRole);
      setActivePortalState(getDefaultPortal(newRole));
    }
  };

  const preProvisionStaff = async (data: {
    email: string;
    fullName: string;
    role: UserRole;
    department: string;
    staffIdNumber: string;
    phone?: string;
  }) => {
    if (!isPlatformAdmin) {
      throw new Error('Unauthorized: Only Platform Administrators can onboard staff.');
    }
    const { firestoreService } = await import('../lib/firestoreService');
    await firestoreService.users.preProvisionStaff(data);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        user,
        school: defaultSchool,
        isAuthenticated: !!user && !!firebaseUser,
        isLoading,
        activeRole,
        isPlatformAdmin,
        activePortal,
        allowedPortals,
        setActivePortal,
        onboardingError,
        clearOnboardingError,
        loginWithGoogle,
        sendEmailSignInLink,
        completeEmailSignInLink,
        logout,
        assignUserRole,
        preProvisionStaff,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
