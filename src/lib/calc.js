// ============================================================
//  calc.js — the "brain": all the Pool math & formatting helpers.
//  Keeping logic here (separate from components) keeps the UI simple.
// ============================================================

// 'YYYY-MM-DD' -> 'YYYY-MM'
export const monthKey = (iso) => iso.slice(0, 7);

// format money the Indian way: 1680 -> "₹1,680"
export const rupee = (n) =>
  '₹' + Math.round(n).toLocaleString('en-IN');

// the Pool reconciliation for one month — your own money, PLUS any
// debts that move through your pocket (via === 'pocket').
// debts default to 'account' (no pocket effect) when unset.
export function monthTotals(entries, mk, debts = []) {
  const inMonth = entries.filter((e) => monthKey(e.date) === mk);
  const ownTopups = inMonth.filter((e) => e.kind === 'topup' && (e.source ?? 'own') === 'own');
  const pulled = ownTopups.reduce((sum, e) => sum + e.amount, 0);
  const pocketSpends = inMonth
    .filter((e) => e.kind === 'spend' && (e.from ?? 'pocket') === 'pocket')
    .reduce((sum, e) => sum + e.amount, 0);
  const directBuys = ownTopups
    .filter((e) => (e.purpose || '').trim() !== '')
    .reduce((sum, e) => sum + e.amount, 0);

  // debt cash events that touch the pocket, attributed by their dates.
  // The OPEN side uses `via` (where it was taken from / received into);
  // the SETTLE side uses `settledVia` (where it was cleared from / into),
  // which may differ — e.g. borrow into pocket, repay from your account.
  let debtIn = 0, debtOut = 0;
  for (const d of debts) {
    const openVia = d.via ?? 'account';
    const settleVia = d.settledVia ?? d.via ?? 'account'; // fall back for older debts
    const openedThisMonth = monthKey(d.date) === mk;
    const settledThisMonth = d.status === 'settled' && d.settledDate && monthKey(d.settledDate) === mk;
    if (d.direction === 'borrowed') {
      if (openedThisMonth && openVia === 'pocket') debtIn += d.amount;    // borrowed cash came in
      if (settledThisMonth && settleVia === 'pocket') debtOut += d.amount; // repaid from pocket → went out
    } else {
      if (openedThisMonth && openVia === 'pocket') debtOut += d.amount;   // lent cash went out
      if (settledThisMonth && settleVia === 'pocket') debtIn += d.amount; // returned into pocket → came in
    }
  }

  const moneyIn = pulled + debtIn;
  const spent = pocketSpends + directBuys + debtOut;
  const pocket = moneyIn - spent;               // cash still in your pocket
  return { pulled, moneyIn, debtIn, debtOut, spent, poolSpends: pocketSpends, directBuys, pocket };
}

// "Given to me" funds — per person/purpose, across all time.
// received = given top-ups for that label; spent = spends drawn from it.
export function givenFunds(entries) {
  const map = {};
  for (const e of entries) {
    if (e.kind === 'topup' && e.source === 'given') {
      const k = e.givenFor || 'Given';
      (map[k] ||= { label: k, received: 0, spent: 0 }).received += e.amount;
    } else if (e.kind === 'spend' && e.from === 'given') {
      const k = e.givenFor || 'Given';
      (map[k] ||= { label: k, received: 0, spent: 0 }).spent += e.amount;
    }
  }
  return Object.values(map).map((f) => ({ ...f, balance: f.received - f.spent }));
}

// all months that appear in the data, newest first
export function monthsPresent(entries) {
  const keys = [...new Set(entries.map((e) => monthKey(e.date)))];
  return keys.sort().reverse();
}

// 'YYYY-MM' -> 'November 2026'
export function monthLabel(mk) {
  const [y, m] = mk.split('-');
  return new Date(Number(y), Number(m) - 1, 1)
    .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// '2026-11-05' -> 'Nov 5'
export function dayLabel(iso) {
  return new Date(iso + 'T00:00:00')
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// pick a little emoji icon for an entry
const ICONS = {
  chocolate: '🍫', 'ice cream': '🍦', groceries: '🛒', bus: '🚌',
  coffee: '☕', movie: '🎬', pizza: '🍕', headphones: '🎧',
  shoes: '👟', rent: '🏠', fuel: '⛽', food: '🍽️',
};
export function iconFor(entry) {
  const purpose = entry.purpose || '';
  if (entry.kind === 'topup') return purpose.trim() ? '🛍️' : '🏦';
  const p = purpose.toLowerCase();
  for (const key in ICONS) if (p.includes(key)) return ICONS[key];
  return '🧾';
}
