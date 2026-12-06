// ============================================================
//  lib/contact.js — save a contact-form message to Firestore.
//  Anyone (even signed-out) may CREATE a message; see
//  firestore.rules. No client can read them — you read the
//  `contactMessages` collection in the Firebase console.
// ============================================================

import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export function sendContactMessage({ name, email, message }) {
  return addDoc(collection(db, 'contactMessages'), {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    // who sent it, if they happened to be signed in (null otherwise)
    uid: auth.currentUser ? auth.currentUser.uid : null,
    createdAt: serverTimestamp(),
  });
}
