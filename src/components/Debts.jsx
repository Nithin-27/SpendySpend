// ============================================================
//  Debts (Tab 4) — a ledger of money lent & borrowed.
//   • "Owed to me"  = money you lent (mark Returned when paid back)
//   • "You owe"     = money you borrowed (mark Cleared when you repay)
//  Settled ones drop to a history list. Separate from pocket math.
// ============================================================

import { rupee, dayLabel } from '../lib/calc';
import { confirmDialog } from '../lib/confirm';

export default function Debts({ debts, onSettle }) {
  const lentOpen = debts.filter((d) => d.direction === 'lent' && d.status === 'open');
  const borrowedOpen = debts.filter((d) => d.direction === 'borrowed' && d.status === 'open');
  const settled = debts.filter((d) => d.status === 'settled');

  const owedToMe = lentOpen.reduce((s, d) => s + d.amount, 0);
  const iOwe = borrowedOpen.reduce((s, d) => s + d.amount, 0);

  if (debts.length === 0) {
    return <p className="hint-note">No debts yet. Tap + → Debt to track money you lent or borrowed.</p>;
  }

  async function confirmSettle(d) {
    const label = d.direction === 'lent' ? 'returned' : 'cleared';
    const ok = await confirmDialog({
      title: `Mark as ${label}?`,
      message: `${d.person}'s ${rupee(d.amount)} will move to settled.`,
      confirmLabel: 'Yes',
    });
    if (ok) onSettle(d.id);
  }

  const viaText = (d) =>
    d.via === 'pocket' ? (d.direction === 'lent' ? 'from pocket' : 'into pocket')
    : d.via === 'account' ? (d.direction === 'lent' ? 'from account' : 'into account')
    : '';
  const sub = (d, verb) => [verb, viaText(d), dayLabel(d.date)].filter(Boolean).join(' · ');

  return (
    <div>
      <div className="debt-summary">
        <div><span className="ds-cap">Owed to me</span><span className="ds-v in num">{rupee(owedToMe)}</span></div>
        <div><span className="ds-cap">You owe</span><span className="ds-v out num">{rupee(iOwe)}</span></div>
      </div>

      {lentOpen.length > 0 && (
        <>
          <div className="month-head"><span className="mh-month">Owed to me</span></div>
          {lentOpen.map((d) => (
            <div className="debt-row" key={d.id}>
              <div className="debt-ic in">↩</div>
              <div className="row-meta">
                <div className="row-title">{d.person}</div>
                <div className="row-sub">{sub(d, 'lent')}</div>
              </div>
              <div className="debt-amt in num">{rupee(d.amount)}</div>
              <button className="settle-btn" onClick={() => confirmSettle(d)}>Returned</button>
            </div>
          ))}
        </>
      )}

      {borrowedOpen.length > 0 && (
        <>
          <div className="month-head"><span className="mh-month">You owe</span></div>
          {borrowedOpen.map((d) => (
            <div className="debt-row" key={d.id}>
              <div className="debt-ic out">↪</div>
              <div className="row-meta">
                <div className="row-title">{d.person}</div>
                <div className="row-sub">{sub(d, 'borrowed')}</div>
              </div>
              <div className="debt-amt out num">{rupee(d.amount)}</div>
              <button className="settle-btn" onClick={() => confirmSettle(d)}>Cleared</button>
            </div>
          ))}
        </>
      )}

      {settled.length > 0 && (
        <>
          <div className="month-head"><span className="mh-month">Settled</span></div>
          {settled.map((d) => (
            <div className="debt-row settled" key={d.id}>
              <div className="debt-ic done">✓</div>
              <div className="row-meta">
                <div className="row-title">{d.person}</div>
                <div className="row-sub">{sub(d, d.direction === 'lent' ? 'Returned' : 'Cleared')}</div>
              </div>
              <div className="debt-amt num">{rupee(d.amount)}</div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
