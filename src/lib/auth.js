// ============================================================
//  lib/auth.js — sign in / sign out with Google.
// ============================================================
import { auth } from '../firebase';
import {
  GoogleAuthProvider, signInWithPopup, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
} from 'firebase/auth';

const provider = new GoogleAuthProvider();
// always show the account chooser, so "switch account" can pick a different one
provider.setCustomParameters({ prompt: 'select_account' });

// opens the Google popup; Firebase handles the rest
export function signInWithGoogle() {
  return signInWithPopup(auth, provider);
}

// signs the current user out
export function signOutUser() {
  return signOut(auth);
}

// ---- Username + password (no real email) ----------------------------
// Firebase's password engine needs an email, so we map each username to a
// synthetic internal address. No real email is ever used, sent, or verified;
// Firebase still stores & hashes the password on its own servers.
const USERNAME_DOMAIN = 'spendyspend.app';

function toEmail(username) {
  return `${username.trim().toLowerCase()}@${USERNAME_DOMAIN}`;
}

export async function signUpWithUsername(username, password) {
  const clean = username.trim().toLowerCase();
  const cred = await createUserWithEmailAndPassword(auth, toEmail(clean), password);
  await updateProfile(cred.user, { displayName: clean });
  return cred;
}

export function signInWithUsername(username, password) {
  return signInWithEmailAndPassword(auth, toEmail(username), password);
}
