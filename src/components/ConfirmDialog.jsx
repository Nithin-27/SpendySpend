// ============================================================
//  ConfirmHost — the in-app confirm dialog. Mount once.
//  Resolves confirmDialog(...)'s promise with true/false.
// ============================================================

import { useEffect, useState } from 'react';
import { registerConfirm } from '../lib/confirm';

export default function ConfirmHost() {
  const [state, setState] = useState(null); // { opts, resolve }

  useEffect(() => {
    registerConfirm((opts) => new Promise((resolve) => setState({ opts, resolve })));
    return () => registerConfirm(null);
  }, []);

  if (!state) return null;
  const { opts, resolve } = state;
  const done = (v) => { resolve(v); setState(null); };

  // When `choices` is given, show one button per choice and resolve with its
  // `value` (or false on cancel). Otherwise it's a plain OK / Cancel confirm.
  const choices = opts.choices;

  return (
    <div className="confirm-overlay" onClick={(e) => e.target === e.currentTarget && done(false)}>
      <div className="confirm-box" role="dialog" aria-modal="true">
        {opts.title && <h3>{opts.title}</h3>}
        {opts.message && <p className="confirm-msg">{opts.message}</p>}
        {choices ? (
          <div className="confirm-actions stack">
            {choices.map((c) => (
              <button key={c.value} className="confirm-ok" onClick={() => done(c.value)}>{c.label}</button>
            ))}
            <button className="confirm-cancel" onClick={() => done(false)}>{opts.cancelLabel || 'Cancel'}</button>
          </div>
        ) : (
          <div className="confirm-actions">
            <button className="confirm-cancel" onClick={() => done(false)}>{opts.cancelLabel || 'Cancel'}</button>
            <button className={'confirm-ok' + (opts.danger ? ' danger' : '')} onClick={() => done(true)}>
              {opts.confirmLabel || 'Confirm'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
