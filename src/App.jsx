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
import ToastHost from './components/Toast';
import ConfirmHost from './components/ConfirmDialog';

import { useAuth } from './hooks/useAuth';
import { useEntries } from './hooks/useEntries';
import { useDebts } from './hooks/useDebts';
import { signOutUser } from './lib/auth';
import { showToast } from './lib/toast';
import { confirmDialog } from './lib/confirm';
import { monthsPresent, monthTotals, monthLabel, givenFunds } from './lib/calc';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="splash"><Logo width={120} /></div>;
  }
  if (!user) {
    return <Login />;
  }
  // key by uid so switching accounts fully resets the app's state
  return <Home key={user.uid} user={user} />;
}

// The actual app, rendered only once we know a user is signed in.
function Home({ user }) {
  // live entries from Firestore for THIS user (empty while loading)
  const { entries, add, update, remove } = useEntries(user.uid);
  const { debts, add: createDebt, settle: settleDebt } = useDebts(user.uid);

  // months that have data, plus the current month, newest first
  const currentMk = new Date().toISOString().slice(0, 7);
  const months = [...new Set([currentMk, ...monthsPresent(entries)])].sort().reverse();
  const [month, setMonth] = useState(months[0]);
  const [tab, setTab] = useState('topups');
  const [addOpen, setAddOpen] = useState(false);
  const [editEntry, setEditEntry] = useState(null);

  // display name: a custom name the user set, else their Google first name
  const nameKey = `ss-name-${user.uid}`; // per-account, so names don't bleed across accounts
  const [customName, setCustomName] = useState(() => {
    try { return localStorage.getItem(nameKey) || ''; } catch { return ''; }
  });
  // name = the custom name they set, else Google's name, else the username
  // part of the account id (works for username accounts even before
  // displayName propagates), else a friendly fallback.
  const firstName = user.displayName
    ? user.displayName.split(' ')[0]
    : (user.email ? user.email.split('@')[0] : 'there');
  const name = customName || firstName;
  function rename(n) {
    setCustomName(n);
    try { localStorage.setItem(nameKey, n); } catch {}
  }
  async function switchAccount() {
    // sign out → the login screen, where you sign in as a different account
    // (username+password OR a different Google account). Works for both types.
    try { await signOutUser(); }
    catch (e) { showToast('Could not switch account.', 'error'); }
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
    catch (e) { showToast('Could not save — check your connection and try again.', 'error'); }
  }
  async function updateEntry(id, data) {
    try { await update(id, data); }
    catch (e) { showToast('Could not save changes — try again.', 'error'); }
  }
  function startEdit(entry) { setEditEntry(entry); setAddOpen(true); }
  async function deleteEntry(entry) {
    const ok = await confirmDialog({
      title: 'Delete entry?',
      message: `"${entry.purpose || 'This entry'}" will be permanently removed.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try { await remove(entry.id); }
    catch (e) { showToast('Could not delete — try again.', 'error'); }
  }
  function openAdd() { setEditEntry(null); setAddOpen(true); }
  function closeSheet() { setAddOpen(false); setEditEntry(null); }
  async function addDebt(debt) {
    try { await createDebt(debt); }
    catch (e) { showToast('Could not save the debt — try again.', 'error'); }
  }
  async function settle(id) {
    try { await settleDebt(id); }
    catch (e) { showToast('Could not update — try again.', 'error'); }
  }

  return (
    <div className="app">
      <Welcome entries={entries} debts={debts} name={name} />

      <Header
        name={name}
        onRename={rename}
        user={user}
        onLogout={signOutUser}
        onSwitch={switchAccount}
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
              {tab === 'topups' && <TopUps entries={entries} onEdit={startEdit} onDelete={deleteEntry} />}
              {tab === 'pulse' && <Pulse entries={entries} />}
              {tab === 'spends' && <Spends entries={entries} onEdit={startEdit} onDelete={deleteEntry} />}
              {tab === 'debts' && <Debts debts={debts} onSettle={settle} />}
            </div>
          </section>
        </div>
      </main>

      <button className="fab" onClick={openAdd} aria-label="Add money">+</button>
      <AddSheet open={addOpen} onClose={closeSheet} onAdd={addEntry} onUpdate={updateEntry} onAddDebt={addDebt} funds={funds} editEntry={editEntry} />

      <ToastHost />
      <ConfirmHost />
    </div>
  );
}
