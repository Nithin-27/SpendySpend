// ============================================================
//  TopUps (Tab 1) — money pulled from the bank, grouped by month.
//  A top-up with a purpose shows a "direct buy" chip.
// ============================================================

import EntryRow from './EntryRow';
import { monthsPresent, monthTotals, monthLabel, monthKey, dayLabel, rupee, iconFor } from '../lib/calc';

export default function TopUps({ entries, onEdit, onDelete }) {
  // own money only — given money shows in its own card
  const topups = entries.filter((e) => e.kind === 'topup' && (e.source ?? 'own') === 'own');
  const months = monthsPresent(topups);

  if (topups.length === 0) {
    return <p className="hint-note">No top-ups yet. Tap + to add money you pulled from the bank.</p>;
  }

  return (
    <div>
      {months.map((mk) => {
        const rows = topups
          .filter((e) => monthKey(e.date) === mk)
          .sort((a, b) => (a.date < b.date ? 1 : -1));
        const total = monthTotals(entries, mk).pulled;

        return (
          <section key={mk}>
            <div className="month-head">
              <span className="mh-month">{monthLabel(mk)}</span>
              <span className="mh-total in num">+ {rupee(total)}</span>
            </div>
            <div className="rows">
              {rows.map((e) => {
                const direct = (e.purpose || '').trim() !== '';
                return (
                  <EntryRow
                    key={e.id}
                    kind="in"
                    icon={iconFor(e)}
                    title={direct ? e.purpose : 'Pocket top-up'}
                    sub={dayLabel(e.date) + (direct ? ' · from bank' : ' · to pocket')}
                    tag={direct ? 'direct buy' : null}
                    amount={rupee(e.amount)}
                    onEdit={() => onEdit(e)}
                    onDelete={() => onDelete(e)}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
