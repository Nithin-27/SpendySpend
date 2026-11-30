// ============================================================
//  lib/auth.js — sign in / sign out with Google.
// ============================================================
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const provider = new GoogleAuthProvider();

// opens the Google popup; Firebase handles the rest
export function signInWithGoogle() {
  return signInWithPopup(auth, provider);
}

// signs the current user out
export function signOutUser() {
  return signOut(auth);
}
