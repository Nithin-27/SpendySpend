// ============================================================
//  GivenFunds — money others gave you, per person/purpose, with
//  how much of each is left. Tap a fund to expand its activity
//  (what you spent it on, and the amounts received).
// ============================================================

import { useState } from 'react';
import { rupee, dayLabel } from '../lib/calc';

export default function GivenFunds({ funds, entries }) {
  const active = funds.filter((f) => f.received > 0);
  const [open, setOpen] = useState(null); // which fund label is expanded

  if (active.length === 0) return null;

  // all activity (received + spends) for one fund, newest first
  function txFor(label) {
    return entries
      .filter((e) =>
        e.givenFor === label &&
        ((e.kind === 'topup' && e.source === 'given') ||
         (e.kind === 'spend' && e.from === 'given'))
      )
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  return (
    <section className="given-card">
      <div className="given-head">Given to me</div>

      {active.map((f) => {
        const isOpen = open === f.label;
        const tx = isOpen ? txFor(f.label) : [];
        return (
          <div className="given-fund" key={f.label}>
            <button className="given-row" onClick={() => setOpen(isOpen ? null : f.label)} aria-expanded={isOpen}>
              <div className="given-meta">
                <div className="given-label">{f.label} <span className="given-caret">{isOpen ? '▾' : '▸'}</span></div>
                <div className="given-sub">{rupee(f.spent)} spent of {rupee(f.received)}</div>
              </div>
              <div className={'given-bal num' + (f.balance < 0 ? ' over' : f.balance === 0 ? ' done' : '')}>
                {f.balance > 0 ? rupee(f.balance) + ' left' : f.balance === 0 ? 'done' : rupee(-f.balance) + ' over'}
              </div>
            </button>

            {isOpen && (
              <div className="given-tx">
                {tx.map((e) => (
                  <div className="given-tx-row" key={e.id}>
                    <span className="gtx-p">{e.kind === 'spend' ? (e.purpose || 'Spent') : 'Received'}</span>
                    <span className="gtx-d">{dayLabel(e.date)}</span>
                    <span className={'gtx-a num ' + (e.kind === 'spend' ? 'out' : 'in')}>
                      {e.kind === 'spend' ? '−' : '+'}{rupee(e.amount)}
                    </span>
                  </div>
                ))}
                {tx.length === 0 && <div className="given-tx-row"><span className="gtx-p" style={{ color: 'var(--muted)' }}>No activity yet</span></div>}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
