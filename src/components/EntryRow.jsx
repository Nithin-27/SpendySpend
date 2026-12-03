// ============================================================
//  EntryRow — one reusable row (icon · title/sub · amount), with
//  an optional ⋮ menu (Edit / Delete) when handlers are passed.
//  kind is 'in' (emerald) or 'out' (coral).
// ============================================================

import { useState } from 'react';

export default function EntryRow({ icon, title, sub, amount, kind, tag, onEdit, onDelete }) {
  const [menu, setMenu] = useState(false);
  const hasMenu = onEdit || onDelete;

  return (
    <div className="row">
      <div className={'row-ic ' + kind}>{icon}</div>
      <div className="row-meta">
        <div className="row-title">
          {title}
          {tag && <span className="chip">{tag}</span>}
        </div>
        <div className="row-sub">{sub}</div>
      </div>
      <div className={'row-amt num ' + kind}>{amount}</div>

      {hasMenu && (
        <div className="row-menu">
          <button className="kebab" onClick={() => setMenu((m) => !m)} aria-label="More options">⋮</button>
          {menu && (
            <>
              <div className="menu-backdrop" onClick={() => setMenu(false)} />
              <div className="menu-pop" role="menu">
                {onEdit && <button role="menuitem" onClick={() => { setMenu(false); onEdit(); }}>Edit</button>}
                {onDelete && <button role="menuitem" className="danger" onClick={() => { setMenu(false); onDelete(); }}>Delete</button>}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
