// ============================================================
//  Sample data — used until we wire up Firebase.
//
//  Every entry is one money movement:
//    kind: 'topup' (pulled from the bank)  |  'spend' (from the pocket)
//    For a 'topup', a non-empty `purpose` means a DIRECT BUY
//    (money that left the bank and was spent in one go → counts as spent).
// ============================================================

export const sampleEntries = [
  // ---- November 2026 ----
  { id: 'n1', kind: 'topup', amount: 2000, date: '2026-11-01', purpose: '' },
  { id: 'n2', kind: 'topup', amount: 1200, date: '2026-11-12', purpose: 'Headphones' }, // direct buy
  { id: 'n3', kind: 'topup', amount: 1000, date: '2026-11-20', purpose: '' },
  { id: 'n4', kind: 'spend', amount: 30,  date: '2026-11-02', purpose: 'Chocolate' },
  { id: 'n5', kind: 'spend', amount: 80,  date: '2026-11-03', purpose: 'Ice cream' },
  { id: 'n6', kind: 'spend', amount: 540, date: '2026-11-05', purpose: 'Groceries' },
  { id: 'n7', kind: 'spend', amount: 300, date: '2026-11-09', purpose: 'Bus pass' },
  { id: 'n8', kind: 'spend', amount: 120, date: '2026-11-15', purpose: 'Coffee' },
  { id: 'n9', kind: 'spend', amount: 250, date: '2026-11-18', purpose: 'Movie' },

  // ---- October 2026 ----
  { id: 'o1', kind: 'topup', amount: 2500, date: '2026-10-01', purpose: '' },
  { id: 'o2', kind: 'topup', amount: 1300, date: '2026-10-08', purpose: 'Running shoes' }, // direct buy
  { id: 'o3', kind: 'spend', amount: 620, date: '2026-10-06', purpose: 'Pizza night' },
  { id: 'o4', kind: 'spend', amount: 920, date: '2026-10-14', purpose: 'Groceries' },
];
