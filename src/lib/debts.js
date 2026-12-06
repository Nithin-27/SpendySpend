// ============================================================
//  lib/debts.js — a separate ledger at users/{uid}/debts.
//  A debt: { direction: 'lent' | 'borrowed', person, amount, date,
//            status: 'open' | 'settled', settledAt? }
//  It does NOT touch the pocket math — it's its own tracker.
// ============================================================
import { db } from '../firebase';
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, serverTimestamp,
} from 'firebase/firestore';

function debtsCol(uid) {
  return collection(db, 'users', uid, 'debts');
}

export function watchDebts(uid, onChange) {
  const q = query(debtsCol(uid), orderBy('date', 'desc'));
  return onSnapshot(q, (snap) => {
    onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function addDebt(uid, debt) {
  return addDoc(debtsCol(uid), { ...debt, status: 'open', createdAt: serverTimestamp() });
}

// mark a debt returned (lent) / cleared (borrowed).
// settledDate (a plain 'YYYY-MM-DD') is what we bucket the cash-out by.
// settledVia ('pocket' | 'account') is where the money was cleared from/into,
// which drives whether settling touches the pocket.
export function settleDebt(uid, id, settledVia = 'pocket') {
  return updateDoc(doc(db, 'users', uid, 'debts', id), {
    status: 'settled',
    settledAt: serverTimestamp(),
    settledDate: new Date().toISOString().slice(0, 10),
    settledVia,
  });
}

export function deleteDebt(uid, id) {
  return deleteDoc(doc(db, 'users', uid, 'debts', id));
}
