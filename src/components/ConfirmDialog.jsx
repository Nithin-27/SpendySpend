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

  return (
    <div className="confirm-overlay" onClick={(e) => e.target === e.currentTarget && done(false)}>
      <div className="confirm-box" role="dialog" aria-modal="true">
        {opts.title && <h3>{opts.title}</h3>}
        {opts.message && <p className="confirm-msg">{opts.message}</p>}
        <div className="confirm-actions">
          <button className="confirm-cancel" onClick={() => done(false)}>{opts.cancelLabel || 'Cancel'}</button>
          <button className={'confirm-ok' + (opts.danger ? ' danger' : '')} onClick={() => done(true)}>
            {opts.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
