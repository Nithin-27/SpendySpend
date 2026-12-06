// ============================================================
//  hooks/useDebts.js — live debts for the user, plus helpers.
//  Returns { debts, add, settle, remove }.
// ============================================================
import { useState, useEffect } from 'react';
import { watchDebts, addDebt, settleDebt, deleteDebt } from '../lib/debts';

export function useDebts(uid) {
  const [debts, setDebts] = useState([]);

  useEffect(() => {
    if (!uid) return;
    return watchDebts(uid, setDebts);
  }, [uid]);

  return {
    debts,
    add: (debt) => addDebt(uid, debt),
    settle: (id, settledVia) => settleDebt(uid, id, settledVia),
    remove: (id) => deleteDebt(uid, id),
  };
}
