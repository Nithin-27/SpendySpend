// ============================================================
//  Header — sticky top bar: logo + wordmark + theme toggle,
//  and the month switcher ( ‹  November 2026  › ).
// ============================================================

import { useState, useEffect } from 'react';
import Logo from './Logo';

export default function Header({ monthLabel, onPrev, onNext, canPrev, canNext }) {
  // light/dark theme, remembered per device
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('ss-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    try { localStorage.setItem('ss-theme', dark ? 'dark' : 'light'); } catch {}
  }, [dark]);

  return (
    <header className="app-header">
      <div className="brand-row">
        <div className="brand">
          <Logo width={46} />
          <span className="wordmark-sm">Spendy<span>Spend</span></span>
        </div>
        <button className="icon-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">◐</button>
      </div>

      <div className="month-nav">
        <button className="chev" onClick={onPrev} disabled={!canPrev} aria-label="Previous month">‹</button>
        <span className="month-label">{monthLabel}</span>
        <button className="chev" onClick={onNext} disabled={!canNext} aria-label="Next month">›</button>
      </div>
    </header>
  );
}
