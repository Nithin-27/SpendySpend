// ============================================================
//  KebabMenu — a reusable "⋮" button that opens a small popup
//  menu. Pass `items`: [{ label, onClick, danger? }].
//  Used by EntryRow (Edit/Delete) and DebtRow (Delete).
// ============================================================

import { useState } from 'react';

export default function KebabMenu({ items = [] }) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  return (
    <div className="row-menu">
      <button className="kebab" onClick={() => setOpen((o) => !o)} aria-label="More options">⋮</button>
      {open && (
        <>
          <div className="menu-backdrop" onClick={() => setOpen(false)} />
          <div className="menu-pop" role="menu">
            {items.map((it) => (
              <button
                key={it.label}
                role="menuitem"
                className={it.danger ? 'danger' : undefined}
                onClick={() => { setOpen(false); it.onClick(); }}
              >
                {it.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
