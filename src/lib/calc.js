// ============================================================
//  calc.js — the "brain": all the Pool math & formatting helpers.
//  Keeping logic here (separate from components) keeps the UI simple.
// ============================================================

// 'YYYY-MM-DD' -> 'YYYY-MM'
export const monthKey = (iso) => iso.slice(0, 7);

// format money the Indian way: 1680 -> "₹1,680"
export const rupee = (n) =>
  '₹' + Math.round(n).toLocaleString('en-IN');

// an OWN top-up WITH a purpose is a "direct buy" (already spent).
// (given-money top-ups are never direct buys — they're their own fund.)
export const isDirectBuy = (e) =>
  e.kind === 'topup' && (e.source ?? 'own') === 'own' && e.purpose.trim() !== '';

// the Pool reconciliation for one month — YOUR OWN money only.
// (given money is tracked separately via givenFunds below.)
export function monthTotals(entries, mk) {
  const inMonth = entries.filter((e) => monthKey(e.date) === mk);
  const ownTopups = inMonth.filter((e) => e.kind === 'topup' && (e.source ?? 'own') === 'own');
  const pulled = ownTopups.reduce((sum, e) => sum + e.amount, 0);
  const pocketSpends = inMonth
    .filter((e) => e.kind === 'spend' && (e.from ?? 'pocket') === 'pocket')
    .reduce((sum, e) => sum + e.amount, 0);
  const directBuys = ownTopups
    .filter((e) => e.purpose.trim() !== '')
    .reduce((sum, e) => sum + e.amount, 0);
  const spent = pocketSpends + directBuys;    // direct buys count as spent
  const pocket = pulled - spent;              // cash still in your pocket
  return { pulled, spent, poolSpends: pocketSpends, directBuys, pocket };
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
  if (entry.kind === 'topup') return entry.purpose.trim() ? '🛍️' : '🏦';
  const p = entry.purpose.toLowerCase();
  for (const key in ICONS) if (p.includes(key)) return ICONS[key];
  return '🧾';
}
