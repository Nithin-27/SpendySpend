// ============================================================
//  Header — sticky top bar. Shows the USER'S name (tap to edit;
//  will auto-fill from the login later) with the "SpendySpend"
//  brand underneath. Plus the month switcher and theme toggle.
// ============================================================

import { useState, useEffect } from 'react';
import Logo from './Logo';

export default function Header({ name, onRename, monthLabel, onPrev, onNext, canPrev, canNext }) {
  // light/dark theme, remembered per device
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('ss-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    try { localStorage.setItem('ss-theme', dark ? 'dark' : 'light'); } catch {}
  }, [dark]);

  const [editing, setEditing] = useState(false);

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

      <button className="icon-btn theme-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">◐</button>
    </header>
  );
}
