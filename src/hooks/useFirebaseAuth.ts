import { useEffect, useState } from 'react';
import { User, auth, onAuthStateChanged, signInWithGoogle, signOutGoogle } from '../firebase';

export function useFirebaseAuth() {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('auth_failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const signOut = async () => {
    setAuthBusy(true);
    try {
      await signOutGoogle();
    } finally {
      setAuthBusy(false);
    }
  };

  return { user, authReady, authBusy, authError, signIn, signOut, clearError: () => setAuthError('') };
}
