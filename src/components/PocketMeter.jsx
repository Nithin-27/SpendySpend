// ============================================================
//  PocketMeter — the hero. A "fuel gauge" bar showing, for the
//  selected month: how much of what you pulled is still in pocket
//  (emerald) vs already spent (coral).
// ============================================================

import { rupee } from '../lib/calc';

export default function PocketMeter({ totals, monthLabel }) {
  const { pulled, spent, pocket } = totals;

  // bar widths as percentages of what was pulled
  const spentPct  = pulled > 0 ? Math.min(100, (spent / pulled) * 100) : 0;
  const pocketPct = pulled > 0 ? Math.max(0, (pocket / pulled) * 100) : 0;
  const over = pocket < 0; // spent more than pulled

  return (
    <section className="meter-card">
      <div className="meter-label">Cash in pocket · {monthLabel}</div>
      <div className={'meter-value num' + (over ? ' over' : '')}>{rupee(pocket)}</div>

      <div className="meter-track">
        <span className="seg-out" style={{ width: spentPct + '%' }} />
        <span className="seg-in" style={{ width: pocketPct + '%' }} />
      </div>

      <div className="meter-legend">
        <span><i className="dot out" /> Spent {rupee(spent)}</span>
        <span>Pulled {rupee(pulled)} <i className="dot in" /></span>
      </div>
    </section>
  );
}
