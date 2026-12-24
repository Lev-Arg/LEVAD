import { useMemo, type PropsWithChildren } from 'react';
import { ConvexProviderWithAuth, ConvexReactClient } from 'convex/react';
import { useAuth } from './AuthContext';

const convexUrl = import.meta.env.VITE_CONVEX_URL;
if (!convexUrl) {
  throw new Error('VITE_CONVEX_URL must be configured to use LEVAD attendance.');
}

const convex = new ConvexReactClient(convexUrl);

function useFirebaseConvexAuth() {
  const { firebaseUser, isLoading } = useAuth();

  return useMemo(
    () => ({
      isLoading,
      isAuthenticated: firebaseUser !== null,
      fetchAccessToken: ({ forceRefreshToken }: { forceRefreshToken: boolean }) =>
        firebaseUser ? firebaseUser.getIdToken(forceRefreshToken) : Promise.resolve(null),
    }),
    [firebaseUser, isLoading],
  );
}

export function ConvexAuthProvider({ children }: PropsWithChildren) {
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useFirebaseConvexAuth}>
      {children}
    </ConvexProviderWithAuth>
  );
}
