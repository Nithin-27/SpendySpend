// ============================================================
//  GivenFunds — a card listing money others gave you, per
//  person/purpose, with how much of each is left. Hidden when
//  you have none.
// ============================================================

import { rupee } from '../lib/calc';

export default function GivenFunds({ funds }) {
  const active = funds.filter((f) => f.received > 0);
  if (active.length === 0) return null;

  return (
    <section className="given-card">
      <div className="given-head">Given to me</div>
      {active.map((f) => (
        <div className="given-row" key={f.label}>
          <div className="given-meta">
            <div className="given-label">{f.label}</div>
            <div className="given-sub">
              {rupee(f.spent)} spent of {rupee(f.received)}
            </div>
          </div>
          <div className={'given-bal num' + (f.balance <= 0 ? ' done' : '')}>
            {f.balance <= 0 ? 'done' : rupee(f.balance) + ' left'}
          </div>
        </div>
      ))}
    </section>
  );
}
