// ============================================================
//  calc.js — the "brain": all the Pool math & formatting helpers.
//  Keeping logic here (separate from components) keeps the UI simple.
// ============================================================

// 'YYYY-MM-DD' -> 'YYYY-MM'
export const monthKey = (iso) => iso.slice(0, 7);

// format money the Indian way: 1680 -> "₹1,680"
export const rupee = (n) =>
  '₹' + Math.round(n).toLocaleString('en-IN');

// a top-up WITH a purpose is a "direct buy" (already spent)
export const isDirectBuy = (e) =>
  e.kind === 'topup' && e.purpose.trim() !== '';

// the Pool reconciliation for one month
export function monthTotals(entries, mk) {
  const inMonth = entries.filter((e) => monthKey(e.date) === mk);
  const pulled = inMonth
    .filter((e) => e.kind === 'topup')
    .reduce((sum, e) => sum + e.amount, 0);
  const poolSpends = inMonth
    .filter((e) => e.kind === 'spend')
    .reduce((sum, e) => sum + e.amount, 0);
  const directBuys = inMonth
    .filter(isDirectBuy)
    .reduce((sum, e) => sum + e.amount, 0);
  const spent = poolSpends + directBuys;      // direct buys count as spent
  const pocket = pulled - spent;              // cash still in your pocket
  return { pulled, spent, poolSpends, directBuys, pocket };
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
