// ============================================================
//  App — now gated by auth:
//   • while Firebase checks  → a brief splash
//   • signed OUT             → the Login screen
//   • signed IN              → the real app (Home)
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
import Login from './components/Login';
import Logo from './components/Logo';
import GivenFunds from './components/GivenFunds';
import Debts from './components/Debts';

import { useAuth } from './hooks/useAuth';
import { useEntries } from './hooks/useEntries';
import { useDebts } from './hooks/useDebts';
import { signOutUser } from './lib/auth';
import { monthsPresent, monthTotals, monthLabel, givenFunds } from './lib/calc';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="splash"><Logo width={120} /></div>;
  }
  if (!user) {
    return <Login />;
  }
  return <Home user={user} />;
}

// The actual app, rendered only once we know a user is signed in.
function Home({ user }) {
  // live entries from Firestore for THIS user (empty while loading)
  const { entries, add } = useEntries(user.uid);
  const { debts, add: createDebt, settle: settleDebt } = useDebts(user.uid);

  // months that have data, plus the current month, newest first
  const currentMk = new Date().toISOString().slice(0, 7);
  const months = [...new Set([currentMk, ...monthsPresent(entries)])].sort().reverse();
  const [month, setMonth] = useState(months[0]);
  const [tab, setTab] = useState('topups');
  const [addOpen, setAddOpen] = useState(false);

  // display name: a custom name the user set, else their Google first name
  const [customName, setCustomName] = useState(() => {
    try { return localStorage.getItem('ss-name') || ''; } catch { return ''; }
  });
  const firstName = user.displayName ? user.displayName.split(' ')[0] : 'there';
  const name = customName || firstName;
  function rename(n) {
    setCustomName(n);
    try { localStorage.setItem('ss-name', n); } catch {}
  }

  const totals = monthTotals(entries, month, debts);
  const funds = givenFunds(entries);
  const monthIndex = months.indexOf(month);

  function shiftMonth(dir) {
    const next = months[monthIndex + dir];
    if (next) setMonth(next);
  }
  async function addEntry(entry) {
    try { await add(entry); } // writes to Firestore; the live listener updates the UI
    catch (e) { console.error(e); alert('Could not save — check your connection and try again.'); }
  }
  async function addDebt(debt) {
    try { await createDebt(debt); }
    catch (e) { console.error(e); alert('Could not save the debt — try again.'); }
  }
  async function settle(id) {
    try { await settleDebt(id); }
    catch (e) { console.error(e); alert('Could not update — try again.'); }
  }

  return (
    <div className="app">
      <Welcome entries={entries} debts={debts} name={name} />

      <Header
        name={name}
        onRename={rename}
        user={user}
        onLogout={signOutUser}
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
            <GivenFunds funds={funds} entries={entries} />
          </aside>

          <section className="content">
            <Tabs active={tab} onChange={setTab} />
            <div className="tab-content">
              {tab === 'topups' && <TopUps entries={entries} />}
              {tab === 'pulse' && <Pulse entries={entries} />}
              {tab === 'spends' && <Spends entries={entries} />}
              {tab === 'debts' && <Debts debts={debts} onSettle={settle} />}
            </div>
          </section>
        </div>
      </main>

      <button className="fab" onClick={() => setAddOpen(true)} aria-label="Add money">+</button>
      <AddSheet open={addOpen} onClose={() => setAddOpen(false)} onAdd={addEntry} onAddDebt={addDebt} funds={funds} />
    </div>
  );
}
