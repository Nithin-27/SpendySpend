// ============================================================
//  lib/entries.js — reading & writing entries in Firestore,
//  under users/{uid}/entries/{entryId}.
// ============================================================
import { db } from '../firebase';
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, serverTimestamp,
} from 'firebase/firestore';

// the current user's "entries" sub-collection
function entriesCol(uid) {
  return collection(db, 'users', uid, 'entries');
}

// Live subscription: calls onChange with the latest entries now AND
// every time they change (even from another device). Returns an
// unsubscribe function. This is what makes sync feel instant.
export function watchEntries(uid, onChange) {
  const q = query(entriesCol(uid), orderBy('date', 'desc'));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onChange(list);
  });
}

// add one entry (Firestore makes the id); createdAt is set by the server
export function addEntryDoc(uid, entry) {
  return addDoc(entriesCol(uid), { ...entry, createdAt: serverTimestamp() });
}

// update fields on one entry
export function updateEntryDoc(uid, id, data) {
  return updateDoc(doc(db, 'users', uid, 'entries', id), data);
}

// delete one entry by id
export function deleteEntryDoc(uid, id) {
  return deleteDoc(doc(db, 'users', uid, 'entries', id));
}
