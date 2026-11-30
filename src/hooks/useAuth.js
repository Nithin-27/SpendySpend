// ============================================================
//  hooks/useAuth.js — a custom hook that tells the app WHO is
//  logged in, and re-renders whenever that changes.
//  Returns { user, loading }:
//    loading = true until Firebase has checked (the first moment)
//    user    = the Firebase user object, or null if signed out
// ============================================================
import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fires now with the current user (or null), and again on every
    // sign-in / sign-out. Returns an "unsubscribe" fn for cleanup.
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { user, loading };
}
