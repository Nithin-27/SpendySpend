// ============================================================
//  ToastHost — renders toasts pushed via showToast(). Mount once.
// ============================================================

import { useEffect, useState } from 'react';
import { onToast } from '../lib/toast';

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => onToast((t) => {
    setToasts((cur) => [...cur, t]);
    setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== t.id)), 3200);
  }), []);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-host">
      {toasts.map((t) => (
        <div key={t.id} className={'toast ' + t.type}>{t.message}</div>
      ))}
    </div>
  );
}
