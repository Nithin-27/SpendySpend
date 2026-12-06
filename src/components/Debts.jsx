// ============================================================
//  Debts (Tab 4) — a ledger of money lent & borrowed.
//   • "Owed to me"  = money you lent (mark Returned when paid back)
//   • "You owe"     = money you borrowed (mark Cleared when you repay)
//  Settled ones drop to a history list. Separate from pocket math.
// ============================================================

import { rupee, dayLabel } from '../lib/calc';
import { confirmDialog } from '../lib/confirm';
import KebabMenu from './KebabMenu';

// One debt row. Carries a ⋮ menu (Delete) plus an optional Settle button
// for open debts. The kebab menu is the shared KebabMenu component.
function DebtRow({ d, icon, kind, sub, settleLabel, onSettle, onDelete }) {
  return (
    <div className={'debt-row' + (kind === 'done' ? ' settled' : '')}>
      <div className={'debt-ic ' + kind}>{icon}</div>
      <div className="row-meta">
        <div className="row-title">{d.person}</div>
        <div className="row-sub">{sub}</div>
      </div>
      <div className={'debt-amt num' + (kind === 'done' ? '' : ' ' + kind)}>{rupee(d.amount)}</div>
      {onSettle && <button className="settle-btn" onClick={onSettle}>{settleLabel}</button>}
      <KebabMenu items={[{ label: 'Delete', onClick: onDelete, danger: true }]} />
    </div>
  );
}

export default function Debts({ debts, onSettle, onDelete }) {
  const lentOpen = debts.filter((d) => d.direction === 'lent' && d.status === 'open');
  const borrowedOpen = debts.filter((d) => d.direction === 'borrowed' && d.status === 'open');
  const settled = debts.filter((d) => d.status === 'settled');

  const owedToMe = lentOpen.reduce((s, d) => s + d.amount, 0);
  const iOwe = borrowedOpen.reduce((s, d) => s + d.amount, 0);

  if (debts.length === 0) {
    return <p className="hint-note">No debts yet. Tap + to track money you lent or borrowed.</p>;
  }

  async function confirmSettle(d) {
    const label = d.direction === 'lent' ? 'returned' : 'cleared';
    // lent → money comes back to you; borrowed → money goes out from you.
    const question = d.direction === 'lent'
      ? `Where did ${d.person}'s ${rupee(d.amount)} go?`
      : `Where did ${d.person}'s ${rupee(d.amount)} come from?`;
    // offer the original source first (the likely answer), then the other.
    // Default a missing `via` to 'account' to match calc.js's pocket math.
    const first = (d.via ?? 'account') === 'account' ? 'account' : 'pocket';
    const order = first === 'pocket' ? ['pocket', 'account'] : ['account', 'pocket'];
    const labels = { pocket: 'My pocket', account: 'My account' };
    const choice = await confirmDialog({
      title: `Mark as ${label}?`,
      message: question,
      choices: order.map((v) => ({ value: v, label: labels[v] })),
    });
    if (choice) onSettle(d.id, choice);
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
            <DebtRow
              key={d.id} d={d} icon="↩" kind="in" sub={sub(d, 'lent')}
              settleLabel="Returned" onSettle={() => confirmSettle(d)} onDelete={() => onDelete(d)}
            />
          ))}
        </>
      )}

      {borrowedOpen.length > 0 && (
        <>
          <div className="month-head"><span className="mh-month">You owe</span></div>
          {borrowedOpen.map((d) => (
            <DebtRow
              key={d.id} d={d} icon="↪" kind="out" sub={sub(d, 'borrowed')}
              settleLabel="Cleared" onSettle={() => confirmSettle(d)} onDelete={() => onDelete(d)}
            />
          ))}
        </>
      )}

      {settled.length > 0 && (
        <>
          <div className="month-head"><span className="mh-month">Settled</span></div>
          {settled.map((d) => (
            <DebtRow
              key={d.id} d={d} icon="✓" kind="done"
              sub={sub(d, d.direction === 'lent' ? 'Returned' : 'Cleared')}
              onDelete={() => onDelete(d)}
            />
          ))}
        </>
      )}
    </div>
  );
}
