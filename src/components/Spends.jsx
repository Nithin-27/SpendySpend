// ============================================================
//  Spends (Tab 3) — daily spending from the pool, grouped by month,
//  with a running total beside each month header.
// ============================================================

import EntryRow from './EntryRow';
import { monthsPresent, monthLabel, monthKey, dayLabel, rupee, iconFor } from '../lib/calc';

export default function Spends({ entries, onEdit, onDelete }) {
  // pocket spends only — spends from given money show under their fund
  const spends = entries.filter((e) => e.kind === 'spend' && (e.from ?? 'pocket') === 'pocket');
  const months = monthsPresent(spends);

  if (spends.length === 0) {
    return <p className="hint-note">No spends yet. Tap + and choose “Spent it”.</p>;
  }

  return (
    <div>
      {months.map((mk) => {
        const rows = spends
          .filter((e) => monthKey(e.date) === mk)
          .sort((a, b) => (a.date < b.date ? 1 : -1));
        const total = rows.reduce((sum, e) => sum + e.amount, 0);

        return (
          <section key={mk}>
            <div className="month-head">
              <span className="mh-month">{monthLabel(mk)}</span>
              <span className="mh-total out num">− {rupee(total)}</span>
            </div>
            <div className="rows">
              {rows.map((e) => (
                <EntryRow
                  key={e.id}
                  kind="out"
                  icon={iconFor(e)}
                  title={e.purpose}
                  sub={dayLabel(e.date)}
                  amount={rupee(e.amount)}
                  onEdit={() => onEdit(e)}
                  onDelete={() => onDelete(e)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
