// ============================================================
//  AddSheet — the "+" popup, also reused for EDITING an entry.
//  Add mode: choose Loaded up / Spent it / Debt, then a form.
//  Edit mode (editEntry passed): jumps straight to that entry's
//  form, prefilled, and saves changes instead of adding.
// ============================================================

import { useState, useEffect } from 'react';

const today = () => new Date().toISOString().slice(0, 10);

export default function AddSheet({ open, onClose, onAdd, onUpdate, onAddDebt, funds = [], editEntry = null }) {
  const [kind, setKind] = useState(null);       // 'topup' | 'spend' | 'debt' | null
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [date, setDate] = useState(today);
  const [tsource, setTsource] = useState('own');   // top-up: 'own' | 'given'
  const [sfrom, setSfrom] = useState('pocket');    // spend:  'pocket' | 'given'
  const [givenFor, setGivenFor] = useState('');    // label
  const [ddir, setDdir] = useState('lent');        // debt: 'lent' | 'borrowed'
  const [dvia, setDvia] = useState('pocket');      // debt: 'pocket' | 'account'
  const [person, setPerson] = useState('');        // debt: who
  const [formErr, setFormErr] = useState('');      // inline validation message

  const editing = !!editEntry;

  // when the sheet opens, prefill from editEntry (edit) or reset (add)
  useEffect(() => {
    if (!open) return;
    setFormErr('');
    if (editEntry) {
      setKind(editEntry.kind);
      setAmount(String(editEntry.amount ?? ''));
      setPurpose(editEntry.purpose || '');
      setDate(editEntry.date || today());
      setTsource(editEntry.source || 'own');
      setSfrom(editEntry.from || 'pocket');
      setGivenFor(editEntry.givenFor || '');
    } else {
      setKind(null); setAmount(''); setPurpose(''); setDate(today());
      setTsource('own'); setSfrom('pocket'); setGivenFor('');
      setDdir('lent'); setDvia('pocket'); setPerson('');
    }
  }, [open, editEntry]);

  function close() { onClose(); }

  function save() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setFormErr('Enter a valid amount.'); return; }

    if (kind === 'debt') {
      if (!person.trim()) { setFormErr('Enter a name.'); return; }
      onAddDebt({ direction: ddir, person: person.trim(), amount: amt, date, via: dvia });
      close();
      return;
    }

    let payload;
    if (kind === 'topup') {
      const given = tsource === 'given';
      if (given && !givenFor.trim()) { setFormErr("Say who or what it's for."); return; }
      payload = {
        kind: 'topup', amount: amt, date,
        source: given ? 'given' : 'own',
        purpose: given ? '' : purpose.trim(),
        givenFor: given ? givenFor.trim() : '',
      };
    } else { // spend
      if (!purpose.trim()) { setFormErr('Add a purpose.'); return; }
      const given = sfrom === 'given';
      if (given && !givenFor) { setFormErr('Pick a fund.'); return; }
      payload = {
        kind: 'spend', amount: amt, date,
        from: given ? 'given' : 'pocket',
        purpose: purpose.trim(),
        givenFor: given ? givenFor : '',
      };
    }

    if (editing) onUpdate(editEntry.id, payload);
    else onAdd(payload);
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
  // in edit mode the "Back" button just cancels (there's no chooser to go back to)
  const backBtn = (
    <button className="cancel" onClick={editing ? close : () => setKind(null)}>
      {editing ? 'Cancel' : '← Back'}
    </button>
  );

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={editing ? 'Edit entry' : 'Add'}>
        <div className="grip" />

        {!kind && !editing && (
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
            <h3>{editing ? 'Edit top-up' : 'Loaded up'}</h3>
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

            {formErr && <p className="form-err">{formErr}</p>}
            <button className="save in" onClick={save}>
              {editing ? 'Save changes' : (tsource === 'given' ? 'Add given money' : 'Add to pocket')}
            </button>
            {backBtn}
          </>
        )}

        {kind === 'spend' && (
          <>
            <h3>{editing ? 'Edit spend' : 'Spent it'}</h3>
            <div className="seg">
              <button className={sfrom === 'pocket' ? 'on' : ''} onClick={() => setSfrom('pocket')}>My pocket</button>
              <button className={sfrom === 'given' ? 'on' : ''} onClick={() => setSfrom('given')} disabled={activeFunds.length === 0 && sfrom !== 'given'}>Given money</button>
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
                  {/* keep the current fund selectable when editing even if it's now at 0 */}
                  {editing && givenFor && !activeFunds.some((f) => f.label === givenFor) && (
                    <option value={givenFor}>{givenFor}</option>
                  )}
                </select>
              </div>
            )}

            {dateField}

            {formErr && <p className="form-err">{formErr}</p>}
            <button className={'save ' + (sfrom === 'given' ? 'in' : 'out')} onClick={save}>
              {editing ? 'Save changes' : 'Log this spend'}
            </button>
            {backBtn}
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

            {formErr && <p className="form-err">{formErr}</p>}
            <button className="save in" onClick={save}>Add debt</button>
            <button className="cancel" onClick={() => setKind(null)}>← Back</button>
          </>
        )}
      </div>
    </div>
  );
}
