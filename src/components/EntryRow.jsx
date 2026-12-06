// ============================================================
//  EntryRow — one reusable row (icon · title/sub · amount), with
//  an optional ⋮ menu (Edit / Delete) when handlers are passed.
//  kind is 'in' (emerald) or 'out' (coral).
// ============================================================

import KebabMenu from './KebabMenu';

export default function EntryRow({ icon, title, sub, amount, kind, tag, onEdit, onDelete }) {
  const items = [];
  if (onEdit) items.push({ label: 'Edit', onClick: onEdit });
  if (onDelete) items.push({ label: 'Delete', onClick: onDelete, danger: true });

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

      <KebabMenu items={items} />
    </div>
  );
}
