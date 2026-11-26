// ============================================================
//  AddSheet — the "+" popup. Step 1: choose Loaded up / Spent it.
//  Step 2: a small form. On save it calls onAdd() with a new entry.
//  (Fully working against local state — no Firebase yet.)
// ============================================================

import { useState } from 'react';

const today = () => new Date().toISOString().slice(0, 10);

export default function AddSheet({ open, onClose, onAdd }) {
  const [kind, setKind] = useState(null);      // 'topup' | 'spend' | null
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [date, setDate] = useState(today);

  function reset() { setKind(null); setAmount(''); setPurpose(''); setDate(today()); }
  function close() { reset(); onClose(); }

  function save() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;                      // need a real amount
    if (kind === 'spend' && !purpose.trim()) return;   // a spend needs a purpose
    onAdd({ kind, amount: amt, purpose: purpose.trim(), date });
    close();
  }

  if (!open) return null;              // render nothing when closed
  const isIn = kind === 'topup';

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Add money">
        <div className="grip" />

        {!kind && (
          <>
            <h3>Add money</h3>
            <p className="q">Where's this money going?</p>
            <div className="choices">
              <button className="choice in" onClick={() => setKind('topup')}>
                <div className="emoji">💰</div>
                <div className="c-t">Loaded up</div>
                <div className="c-s">Pulled from your bank into your pocket</div>
              </button>
              <button className="choice out" onClick={() => setKind('spend')}>
                <div className="emoji">🛍️</div>
                <div className="c-t">Spent it</div>
                <div className="c-s">Spent from your pocket on something</div>
              </button>
            </div>
          </>
        )}

        {kind && (
          <>
            <h3>{isIn ? 'Loaded up' : 'Spent it'}</h3>

            <div className="field">
              <label>Amount</label>
              <div className="amount-wrap">
                <span>₹</span>
                <input type="text" inputMode="decimal" value={amount}
                  onChange={(e) => setAmount(e.target.value)} placeholder="0" autoFocus />
              </div>
            </div>

            <div className="field">
              <label>{isIn ? 'Purpose (optional)' : 'Purpose'}</label>
              <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)}
                placeholder={isIn ? 'e.g. Headphones — or leave blank' : 'e.g. Ice cream'} />
            </div>

            {isIn && (
              <p className="hint">Leave blank to add to your pocket. Add a purpose and it's a direct buy (counts as spent).</p>
            )}

            <div className="field">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <button className={'save ' + (isIn ? 'in' : 'out')} onClick={save}>
              {isIn ? 'Add to pocket' : 'Log this spend'}
            </button>
            <button className="cancel" onClick={() => setKind(null)}>← Back</button>
          </>
        )}
      </div>
    </div>
  );
}
