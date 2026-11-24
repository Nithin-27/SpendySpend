// ============================================================
//  App — the root. Holds the app's state (entries, selected month,
//  active tab, add-sheet open) and composes every component.
// ============================================================

import { useState } from 'react';
import './App.css';

import Header from './components/Header';
import Tabs from './components/Tabs';
import PocketMeter from './components/PocketMeter';
import TopUps from './components/TopUps';
import Pulse from './components/Pulse';
import Spends from './components/Spends';
import AddSheet from './components/AddSheet';
import Welcome from './components/Welcome';

import { sampleEntries } from './data/sampleData';
import { monthsPresent, monthTotals, monthLabel } from './lib/calc';

function App() {
  const [entries, setEntries] = useState(sampleEntries);
  const months = monthsPresent(entries);          // newest first
  const [month, setMonth] = useState(months[0]);  // which month the meter shows
  const [tab, setTab] = useState('topups');
  const [addOpen, setAddOpen] = useState(false);

  // the user's display name (editable now; will come from login later)
  const [name, setName] = useState(() => {
    try { return localStorage.getItem('ss-name') || 'Nithin'; } catch { return 'Nithin'; }
  });
  function rename(n) {
    setName(n);
    try { localStorage.setItem('ss-name', n); } catch {}
  }

  const totals = monthTotals(entries, month);
  const monthIndex = months.indexOf(month);

  // move the selected month: dir +1 = older, -1 = newer
  function shiftMonth(dir) {
    const next = months[monthIndex + dir];
    if (next) setMonth(next);
  }

  // add a new entry to the front of the list (newest id = timestamp)
  function addEntry(entry) {
    setEntries((prev) => [{ ...entry, id: String(Date.now()) }, ...prev]);
  }

  return (
    <div className="app">
      <Welcome entries={entries} name={name} />

      <Header
        name={name}
        onRename={rename}
        monthLabel={monthLabel(month)}
        onPrev={() => shiftMonth(1)}
        onNext={() => shiftMonth(-1)}
        canPrev={monthIndex < months.length - 1}
        canNext={monthIndex > 0}
      />

      <main className="app-main">
        <div className="layout">
          <aside className="rail">
            <PocketMeter totals={totals} monthLabel={monthLabel(month)} />
          </aside>

          <section className="content">
            <Tabs active={tab} onChange={setTab} />
            <div className="tab-content">
              {tab === 'topups' && <TopUps entries={entries} />}
              {tab === 'pulse' && <Pulse entries={entries} />}
              {tab === 'spends' && <Spends entries={entries} />}
            </div>
          </section>
        </div>
      </main>

      <button className="fab" onClick={() => setAddOpen(true)} aria-label="Add money">+</button>
      <AddSheet open={addOpen} onClose={() => setAddOpen(false)} onAdd={addEntry} />
    </div>
  );
}

export default App;
