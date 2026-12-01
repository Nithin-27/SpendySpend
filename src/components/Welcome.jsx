// ============================================================
//  Welcome — the opening moment. Greets by name and counts up
//  this month's pocket balance, with cash notes shimmering down.
//  Auto-dismisses after ~2.4s (or tap to skip).
//
//  Introduces useEffect — code that runs after render (here: the
//  count-up animation and the auto-dismiss timer).
// ============================================================

import { useState, useEffect } from 'react';
import { monthsPresent, monthTotals, rupee } from '../lib/calc';

const NOTES = ['💵', '💸', '💵', '✨', '💶'];

export default function Welcome({ entries, debts = [], name = 'Nithin' }) {
  const [show, setShow] = useState(true);
  const [display, setDisplay] = useState(0);

  // this month's pocket balance = the count-up target
  const latest = monthsPresent(entries)[0] || new Date().toISOString().slice(0, 7);
  const target = monthTotals(entries, latest, debts).pocket;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    if (reduce) {
      setDisplay(target);
    } else {
      let start;
      const dur = 1100;
      const step = (t) => {
        if (!start) start = t;
        const p = Math.min((t - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(target * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    const timer = setTimeout(() => setShow(false), 2400);
    return () => { clearTimeout(timer); if (raf) cancelAnimationFrame(raf); };
  }, [target]);

  if (!show) return null;

  return (
    <div className="welcome-overlay" onClick={() => setShow(false)}>
      <div className="welcome-inner">
        <div className="w-hi">Welcome back,</div>
        <div className="w-name">{name} 👋</div>
        <div className="w-count num">{rupee(display)}</div>
        <div className="w-sub">in your pocket this month</div>
      </div>
      {NOTES.map((n, i) => (
        <span className="w-note" key={i} style={{ left: 8 + i * 20 + '%', animationDelay: i * 0.25 + 's' }}>{n}</span>
      ))}
      <div className="w-tap">tap to skip</div>
    </div>
  );
}
