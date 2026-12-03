// ============================================================
//  hooks/useEntries.js — gives a component the user's live entries
//  plus add/remove helpers. Subscribes while mounted, unsubscribes
//  on cleanup. Returns { entries, loading, add, remove }.
// ============================================================
import { useState, useEffect } from 'react';
import { watchEntries, addEntryDoc, updateEntryDoc, deleteEntryDoc } from '../lib/entries';

export function useEntries(uid) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) return;
    // start listening; watchEntries returns the unsubscribe fn
    const unsubscribe = watchEntries(uid, (list) => {
      setEntries(list);
      setLoading(false);
    });
    return unsubscribe;
  }, [uid]);

  const add = (entry) => addEntryDoc(uid, entry);
  const update = (id, data) => updateEntryDoc(uid, id, data);
  const remove = (id) => deleteEntryDoc(uid, id);

  return { entries, loading, add, update, remove };
}
