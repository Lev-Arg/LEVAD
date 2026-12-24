import React, { lazy, Suspense, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConvexAuthProvider } from './context/ConvexAuthProvider';
import { FirebaseAuthModal } from './components/auth/FirebaseAuthModal';
import { ShieldAlert, LogOut } from 'lucide-react';
import { isSignInWithEmailLink } from 'firebase/auth';
import { auth } from './lib/firebase';

const AppShell = lazy(() => import('./components/shell/AppShell').then((module) => ({
  default: module.AppShell,
})));

function AppContent() {
  const { isLoading, isAuthenticated, onboardingError, logout, clearOnboardingError } = useAuth();
  const [initialView] = useState<string>(() =>
    window.location.hash === '#parent' ? 'parent_portal' : 'control_center',
  );
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(() =>
    isSignInWithEmailLink(auth, window.location.href),
  );
  const [signedIn, setSignedIn] = useState(isAuthenticated);

  React.useEffect(() => {
    setSignedIn(isAuthenticated);
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center text-slate-400 font-sans text-xs">
        <img
          src="/levelace-sentinel-logo.png"
          alt="LEVAD"
          className="w-20 h-20 object-contain rounded-2xl bg-white p-2 mb-4 animate-pulse shadow-xl"
        />
        <span className="text-white font-extrabold tracking-wider uppercase text-sm font-sans">
          LEVAD · LEVELACE SENTINEL
        </span>
        <span className="text-amber-400 text-xs mt-1 font-mono">
          Loading your account...
        </span>
      </div>
    );
  }

  return (
    <>
      {onboardingError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-rose-500/40 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center space-y-5 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-white font-sans">
                Account Not Onboarded
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {onboardingError}
              </p>
            </div>
            <button
              onClick={() => {
                logout();
                clearOnboardingError();
              }}
              className="btn-spill btn-spill-amber w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
          </div>
        </div>
      )}

      <FirebaseAuthModal
        isOpen={isAuthModalOpen || !signedIn}
        mode="levad"
        onSuccess={() => {
          setIsAuthModalOpen(false);
        }}
        onCancel={() => setIsAuthModalOpen(false)}
      />

      <Suspense
        fallback={
          <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center text-sm text-slate-300">
            Loading LEVAD...
          </div>
        }
      >
        {signedIn && isAuthenticated ? (
          <AppShell
            initialView={initialView}
            onNavigateLanding={() => {
              void logout();
            }}
          />
        ) : null}
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ConvexAuthProvider>
        <AppContent />
      </ConvexAuthProvider>
    </AuthProvider>
  );
}
