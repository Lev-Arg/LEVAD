import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  Database,
  CheckCircle2,
  Users,
  Award,
  Globe,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../lib/firebase';
import { isSignInWithEmailLink } from 'firebase/auth';

function getEmailAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : '';

  if (code === 'auth/operation-not-allowed') {
    return 'Email-link sign-in is disabled for this Firebase project. In Firebase Console, open Authentication → Sign-in method and enable Email link (passwordless sign-in). Keep password-based sign-in disabled for the company office.';
  }
  if (code === 'auth/unauthorized-continue-uri') {
    return 'Firebase rejected this sign-in link domain. Add this app’s domain under Authentication → Settings → Authorized domains.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many sign-in link requests. Wait a few minutes before trying again.';
  }
  if (code === 'auth/invalid-email') {
    return 'Enter a valid email address.';
  }

  return error instanceof Error ? error.message : 'Could not complete email sign-in. Please try again.';
}

interface FirebaseAuthModalProps {
  isOpen: boolean;
  mode?: 'levad' | 'corporate';
  onSuccess: (targetView?: string) => void;
  onCancel?: () => void;
}

export const FirebaseAuthModal: React.FC<FirebaseAuthModalProps> = ({
  isOpen,
  mode = 'levad',
  onSuccess,
  onCancel,
}) => {
  const { loginWithGoogle, sendEmailSignInLink, completeEmailSignInLink } = useAuth();
  const [loading, setLoading] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [email, setEmail] = useState(() => window.localStorage.getItem(
    mode === 'corporate' ? 'levelace.auth.emailForSignIn' : 'levad.auth.emailForSignIn',
  ) || '');
  const [emailMode, setEmailMode] = useState(mode === 'corporate');
  const [emailSent, setEmailSent] = useState(false);
  const isEmailLink = isSignInWithEmailLink(auth, window.location.href);
  const handledEmailLinkRef = useRef(false);

  useEffect(() => {
    if (isOpen && mode === 'corporate') {
      setEmailMode(true);
      setEmail(window.localStorage.getItem('levelace.auth.emailForSignIn') || '');
      setEmailSent(false);
      setSignInError(null);
    }
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen || !isEmailLink || handledEmailLinkRef.current) return;
    setEmailMode(true);
    const savedEmail = window.localStorage.getItem(
      mode === 'corporate' ? 'levelace.auth.emailForSignIn' : 'levad.auth.emailForSignIn',
    );
    if (!savedEmail) return;

    handledEmailLinkRef.current = true;
    setEmail(savedEmail);
    setLoading(true);
    void completeEmailSignInLink(savedEmail, mode)
      .then((portal) => {
        onSuccess(
          portal === 'corporate'
            ? 'company_office'
            : portal === 'parents'
            ? 'parent_portal'
            : portal === 'teachers'
              ? 'teacher_dashboard'
              : 'control_center',
        );
      })
      .catch((error: unknown) => {
        setSignInError(getEmailAuthErrorMessage(error));
      })
      .finally(() => setLoading(false));
  }, [completeEmailSignInLink, isEmailLink, isOpen, mode, onSuccess]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setSignInError(null);
    try {
      const portal = await loginWithGoogle();
      onSuccess(
        portal === 'corporate'
          ? 'company_office'
          : portal === 'teachers'
            ? 'teacher_dashboard'
            : portal === 'parents'
              ? 'parent_portal'
              : 'control_center',
      );
    } catch (error) {
      setSignInError(error instanceof Error ? error.message : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleParentAccess = async () => {
    setLoading(true);
    setSignInError(null);
    try {
      await loginWithGoogle('parents');
      onSuccess('parent_portal');
    } catch (error) {
      setSignInError(error instanceof Error ? error.message : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailLink = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setSignInError(null);
    try {
      await sendEmailSignInLink(email, mode);
      setEmailSent(true);
    } catch (error) {
      setSignInError(getEmailAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteEmailLink = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setSignInError(null);
    try {
      const portal = await completeEmailSignInLink(email, mode);
      onSuccess(
        portal === 'corporate'
          ? 'company_office'
          : portal === 'parents'
            ? 'parent_portal'
            : portal === 'teachers'
              ? 'teacher_dashboard'
              : 'control_center',
      );
    } catch (error) {
      setSignInError(getEmailAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl p-7 sm:p-8 text-slate-900 space-y-6">
        {/* Product identity */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm mb-1">
            <img
              src="/levelace-sentinel-logo.png"
              alt="Levelace Sentinel"
              className="w-16 h-16 object-contain"
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            {mode === 'corporate' ? 'LEVELACE SENTINEL' : 'LEVAD'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold">
            {mode === 'corporate' ? 'Managing Director Office' : 'Institutional Access Portal'}
          </p>
        </div>

        

        {emailMode ? (
          <form
            onSubmit={isEmailLink ? handleCompleteEmailLink : handleSendEmailLink}
            className="space-y-4"
          >
            {emailSent ? (
              <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-900">
                {mode === 'corporate'
                  ? 'If this is the configured Managing Director email, a secure sign-in link will arrive shortly. Open it on this device to continue. If you did not request access, you can ignore this message.'
                  : 'If this address belongs to an active LEVAD account, a secure sign-in link will let you enter its assigned portal. Check your inbox and open the link on this device. If you did not request access, you can ignore this message.'}
              </div>
            ) : (
              <>
                <label htmlFor="signin-email" className="block text-xs font-bold text-slate-700">
                  {isEmailLink
                    ? 'Confirm the email address that received the link'
                    : mode === 'corporate'
                      ? 'Managing Director email'
                      : 'Work or school email'}
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={mode === 'corporate' ? 'Managing Director email' : 'you@school.org'}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-sky-700 px-4 py-3 font-bold text-sm text-white hover:bg-sky-800 disabled:opacity-60"
                >
                  <Mail className="w-4 h-4" />
                  {loading ? 'Please wait…' : isEmailLink ? 'Complete sign in' : 'Send sign-in link'}
                </button>
                {!isEmailLink && (
                  <p className="text-center text-xs text-slate-500">
                    {mode === 'corporate'
                      ? 'Only the configured Managing Director email is authorized. Open the link on this device; on another device, enter the same email address again.'
                      : 'Only active, pre-provisioned accounts can enter a portal. Open the link on this device; on another device, enter this email address again.'}
                  </p>
                )}
              </>
            )}
            {mode !== 'corporate' && (
              <button type="button" onClick={() => { setEmailMode(false); setEmailSent(false); }} className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800">
                Back to sign-in options
              </button>
            )}
          </form>
        ) : mode === 'corporate' ? (
          <p className="text-center text-sm text-slate-600">
            Use the passwordless sign-in link sent to the configured Managing Director email.
          </p>
        ) : (
        <div className="space-y-3">
          {/* Google authentication remains available for Google-linked accounts. */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="btn-spill btn-spill-amber w-full flex items-center justify-center gap-3 py-3.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg transition-all"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Sign In with Google</span>
              </>
            )}
          </button>

          <div className="relative flex py-1.5 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-xs font-bold text-slate-400 uppercase">
              Or
            </span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            onClick={handleParentAccess}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 font-bold text-xs sm:text-sm cursor-pointer transition-all"
          >
            <ShieldCheck className="w-4.5 h-4.5 text-sky-700" />
            <span>Open Parents Portal</span>
          </button>
          <button
            type="button"
            onClick={() => setEmailMode(true)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs sm:text-sm cursor-pointer transition-all"
          >
            <Mail className="w-4 h-4" />
            <span>Continue with email</span>
          </button>
        </div>
        )}

        {signInError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900">
            {signInError}
          </p>
        )}

        {onCancel && (
          <div className="text-center pt-1">
            <button
              onClick={onCancel}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
            >
              Cancel and Return
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
