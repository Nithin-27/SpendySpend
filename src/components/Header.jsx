// ============================================================
//  Header — sticky top bar: the user's name (tap ✎ to edit) with
//  the SpendySpend brand underneath, the month switcher, a theme
//  toggle, and the user's avatar (click to sign out).
// ============================================================

import { useState, useEffect } from 'react';
import Logo from './Logo';
import { confirmDialog } from '../lib/confirm';

export default function Header({ name, onRename, user, onLogout, monthLabel, onPrev, onNext, canPrev, canNext }) {
  // light/dark theme, remembered per device
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('ss-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    try { localStorage.setItem('ss-theme', dark ? 'dark' : 'light'); } catch {}
  }, [dark]);

  const [editing, setEditing] = useState(false);

  async function handleLogout() {
    const ok = await confirmDialog({ title: 'Sign out?', message: 'You can sign back in anytime.', confirmLabel: 'Sign out', danger: true });
    if (ok) onLogout();
  }

  return (
    <header className="app-header">
      <div className="brand">
        <Logo width={46} />
        <div className="brand-text">
          {editing ? (
            <input
              className="name-input"
              autoFocus
              defaultValue={name}
              maxLength={24}
              onBlur={(e) => { onRename(e.target.value.trim() || name); setEditing(false); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.target.blur();
                if (e.key === 'Escape') setEditing(false);
              }}
            />
          ) : (
            <button className="name-btn" onClick={() => setEditing(true)} title="Tap to edit your name">
              {name}<span className="edit-ic" aria-hidden="true">✎</span>
            </button>
          )}
          <span className="brandmark">Spendy<span>Spend</span></span>
        </div>
      </div>

      <div className="month-nav">
        <button className="chev" onClick={onPrev} disabled={!canPrev} aria-label="Previous month">‹</button>
        <span className="month-label">{monthLabel}</span>
        <button className="chev" onClick={onNext} disabled={!canNext} aria-label="Next month">›</button>
      </div>

      <div className="header-actions">
        <button className="icon-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">◐</button>
        <button className="avatar-btn" onClick={handleLogout} title={`Sign out (${name})`}>
          {user?.photoURL
            ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />
            : (name ? name[0].toUpperCase() : 'U')}
        </button>
      </div>
    </header>
  );
}
