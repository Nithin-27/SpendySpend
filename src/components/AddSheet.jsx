// ============================================================
//  AddSheet — the "+" popup.
//  Loaded up → My money (pocket) OR Given to me (a named fund).
//  Spent it  → My pocket OR Given money (pick which fund).
//  Debt      → I lent / I borrowed (goes to the separate debts ledger).
// ============================================================

import { useState } from 'react';

const today = () => new Date().toISOString().slice(0, 10);

export default function AddSheet({ open, onClose, onAdd, onAddDebt, funds = [] }) {
  const [kind, setKind] = useState(null);       // 'topup' | 'spend' | 'debt' | null
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [date, setDate] = useState(today);
  const [tsource, setTsource] = useState('own');   // top-up: 'own' | 'given'
  const [sfrom, setSfrom] = useState('pocket');    // spend:  'pocket' | 'given'
  const [givenFor, setGivenFor] = useState('');    // label (typed for a given top-up; selected for a given spend)
  const [ddir, setDdir] = useState('lent');        // debt: 'lent' | 'borrowed'
  const [dvia, setDvia] = useState('pocket');      // debt: 'pocket' | 'account'
  const [person, setPerson] = useState('');        // debt: who

  function reset() {
    setKind(null); setAmount(''); setPurpose(''); setDate(today());
    setTsource('own'); setSfrom('pocket'); setGivenFor(''); setDdir('lent'); setDvia('pocket'); setPerson('');
  }
  function close() { reset(); onClose(); }

  function save() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;

    if (kind === 'topup') {
      if (tsource === 'given') {
        if (!givenFor.trim()) return;
        onAdd({ kind: 'topup', amount: amt, date, source: 'given', givenFor: givenFor.trim(), purpose: '' });
      } else {
        onAdd({ kind: 'topup', amount: amt, date, source: 'own', purpose: purpose.trim() });
      }
    } else if (kind === 'spend') {
      if (!purpose.trim()) return;
      if (sfrom === 'given') {
        if (!givenFor) return;
        onAdd({ kind: 'spend', amount: amt, date, from: 'given', givenFor, purpose: purpose.trim() });
      } else {
        onAdd({ kind: 'spend', amount: amt, date, from: 'pocket', purpose: purpose.trim() });
      }
    } else if (kind === 'debt') {
      if (!person.trim()) return;
      onAddDebt({ direction: ddir, person: person.trim(), amount: amt, date, via: dvia });
    }
    close();
  }

  if (!open) return null;
  const activeFunds = funds.filter((f) => f.balance > 0);

  const amountField = (
    <div className="field">
      <label>Amount</label>
      <div className="amount-wrap">
        <span>₹</span>
        <input type="text" inputMode="decimal" value={amount}
          onChange={(e) => setAmount(e.target.value)} placeholder="0" autoFocus />
      </div>
    </div>
  );
  const dateField = (
    <div className="field">
      <label>Date</label>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
    </div>
  );

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Add">
        <div className="grip" />

        {!kind && (
          <>
            <h3>Add</h3>
            <p className="q">What do you want to add?</p>
            <div className="choices">
              <button className="choice in" onClick={() => setKind('topup')}>
                <div className="emoji">💰</div>
                <div className="c-t">Loaded up</div>
                <div className="c-s">Money into your pocket (or given to you)</div>
              </button>
              <button className="choice out" onClick={() => setKind('spend')}>
                <div className="emoji">🛍️</div>
                <div className="c-t">Spent it</div>
                <div className="c-s">Money you spent</div>
              </button>
              <button className="choice debt full" onClick={() => setKind('debt')}>
                <div className="emoji">🤝</div>
                <div>
                  <div className="c-t">Debt</div>
                  <div className="c-s">Money you lent or borrowed</div>
                </div>
              </button>
            </div>
          </>
        )}

        {kind === 'topup' && (
          <>
            <h3>Loaded up</h3>
            <div className="seg">
              <button className={tsource === 'own' ? 'on' : ''} onClick={() => setTsource('own')}>My money</button>
              <button className={tsource === 'given' ? 'on' : ''} onClick={() => setTsource('given')}>Given to me</button>
            </div>

            {amountField}

            {tsource === 'own' ? (
              <>
                <div className="field">
                  <label>Purpose (optional)</label>
                  <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g. Headphones — or leave blank" />
                </div>
                <p className="hint">Leave blank to add to your pocket. Add a purpose and it's a direct buy (counts as spent).</p>
              </>
            ) : (
              <>
                <div className="field">
                  <label>From whom / what for</label>
                  <input type="text" value={givenFor} onChange={(e) => setGivenFor(e.target.value)}
                    placeholder="e.g. Mom — groceries" />
                </div>
                <p className="hint">Kept separate from your own money, tracked as its own fund.</p>
              </>
            )}

            {dateField}

            <button className="save in" onClick={save}>
              {tsource === 'given' ? 'Add given money' : 'Add to pocket'}
            </button>
            <button className="cancel" onClick={() => setKind(null)}>← Back</button>
          </>
        )}

        {kind === 'spend' && (
          <>
            <h3>Spent it</h3>
            <div className="seg">
              <button className={sfrom === 'pocket' ? 'on' : ''} onClick={() => setSfrom('pocket')}>My pocket</button>
              <button className={sfrom === 'given' ? 'on' : ''} onClick={() => setSfrom('given')} disabled={activeFunds.length === 0}>Given money</button>
            </div>

            {amountField}

            <div className="field">
              <label>Purpose</label>
              <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Ice cream" />
            </div>

            {sfrom === 'given' && (
              <div className="field">
                <label>From which fund</label>
                <select value={givenFor} onChange={(e) => setGivenFor(e.target.value)}>
                  <option value="">Select…</option>
                  {activeFunds.map((f) => (
                    <option key={f.label} value={f.label}>{f.label} (₹{Math.round(f.balance)} left)</option>
                  ))}
                </select>
              </div>
            )}

            {dateField}

            <button className={'save ' + (sfrom === 'given' ? 'in' : 'out')} onClick={save}>Log this spend</button>
            <button className="cancel" onClick={() => setKind(null)}>← Back</button>
          </>
        )}

        {kind === 'debt' && (
          <>
            <h3>Debt</h3>
            <div className="seg">
              <button className={ddir === 'lent' ? 'on' : ''} onClick={() => setDdir('lent')}>I lent</button>
              <button className={ddir === 'borrowed' ? 'on' : ''} onClick={() => setDdir('borrowed')}>I borrowed</button>
            </div>

            {amountField}

            <div className="field">
              <label>Who</label>
              <input type="text" value={person} onChange={(e) => setPerson(e.target.value)} placeholder="e.g. Rahul" />
            </div>

            <div className="field">
              <label>{ddir === 'lent' ? 'Taken from' : 'Received into'}</label>
              <div className="seg">
                <button className={dvia === 'pocket' ? 'on' : ''} onClick={() => setDvia('pocket')}>My pocket</button>
                <button className={dvia === 'account' ? 'on' : ''} onClick={() => setDvia('account')}>My account</button>
              </div>
            </div>
            <p className="hint">
              {dvia === 'pocket'
                ? (ddir === 'lent'
                    ? 'Comes out of your pocket now; added back when returned.'
                    : 'Added to your pocket to spend; removed when you clear it.')
                : "Doesn't touch your pocket — just tracked here."}
            </p>

            {dateField}

            <button className="save in" onClick={save}>Add debt</button>
            <button className="cancel" onClick={() => setKind(null)}>← Back</button>
          </>
        )}
      </div>
    </div>
  );
}
