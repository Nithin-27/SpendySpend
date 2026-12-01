// ============================================================
//  Tabs — the segmented control that switches the three views.
//
//  This is a "controlled" component: it does NOT own the state.
//  The parent (App) decides which tab is active and passes it in
//  as `active`, plus a function `onChange` to call on a click.
//  Keeping the single source of truth in the parent is a core
//  React pattern ("lifting state up").
// ============================================================

// The list of tabs, defined as data. Rendering from an array (below)
// means we never repeat markup — add a tab here and the UI updates.
const TABS = [
  { id: 'topups', label: 'Top-Ups' },
  { id: 'pulse',  label: 'Pulse' },
  { id: 'spends', label: 'Spends' },
  { id: 'debts',  label: 'Debts' },
];

export default function Tabs({ active, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {TABS.map((tab) => (
        <button
          key={tab.id}                      // React needs a stable key per list item
          role="tab"
          aria-selected={active === tab.id} // true only for the active tab (also used for styling)
          className="tab"
          onClick={() => onChange(tab.id)}  // tell the parent which tab was clicked
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
