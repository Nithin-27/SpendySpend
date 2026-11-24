// ============================================================
//  EntryRow — one reusable row (icon · title/sub · amount).
//  Used by both the Top-Ups and Spends lists.
//  kind is 'in' (emerald) or 'out' (coral).
// ============================================================

export default function EntryRow({ icon, title, sub, amount, kind, tag }) {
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
    </div>
  );
}
