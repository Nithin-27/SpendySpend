// ============================================================
//  Pulse (Tab 2) — auto-calculated totals: a grand total pulled
//  across all months on top, then each month's pulled total.
// ============================================================

import { monthsPresent, monthTotals, monthLabel, rupee } from '../lib/calc';

export default function Pulse({ entries }) {
  const months = monthsPresent(entries);
  const perMonth = months.map((mk) => ({ mk, pulled: monthTotals(entries, mk).pulled }));
  const grand = perMonth.reduce((sum, m) => sum + m.pulled, 0);
  const max = Math.max(...perMonth.map((m) => m.pulled), 1); // for the bar widths

  return (
    <div>
      <div className="grand">
        <div className="grand-cap">Total pulled · all months</div>
        <div className="grand-v num">{rupee(grand)}</div>
        <div className="grand-cap2">across {perMonth.length} month{perMonth.length > 1 ? 's' : ''}</div>
      </div>

      {perMonth.map((m) => (
        <div className="pulse-row" key={m.mk}>
          <span className="pr-month">{monthLabel(m.mk).replace(/ \d+$/, '')}</span>
          <span className="pr-bar"><i style={{ width: (m.pulled / max) * 100 + '%' }} /></span>
          <span className="pr-v num">{rupee(m.pulled)}</span>
        </div>
      ))}

      <p className="hint-note">Auto-calculated from your Top-Ups — nothing to type here.</p>
    </div>
  );
}
