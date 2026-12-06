// ============================================================
//  App — now gated by auth:
//   • while Firebase checks  → a brief splash
//   • signed OUT             → the Login screen
//   • signed IN              → the real app (Home)
// ============================================================

import { useState, useEffect, useRef } from 'react';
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
import Footer from './components/Footer';
import HowToUse from './components/HowToUse';
import Contact from './components/Contact';
import ToastHost from './components/Toast';
import ConfirmHost from './components/ConfirmDialog';

import { useAuth } from './hooks/useAuth';
import { useEntries } from './hooks/useEntries';
import { useDebts } from './hooks/useDebts';
import { signOutUser } from './lib/auth';
import { showToast } from './lib/toast';
import { confirmDialog } from './lib/confirm';
import { monthsPresent, monthTotals, monthLabel, givenFunds, rupee } from './lib/calc';

// Tiny hash-based router: reads #how-to-use / #contact from the URL and
// re-renders whenever it changes. No library needed for two static pages.
function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash.replace(/^#\/?/, ''));
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.replace(/^#\/?/, ''));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

export default function App() {
  const route = useHashRoute();
  const { user, loading } = useAuth();

  // Info pages are public — reachable whether or not you're signed in.
  if (route === 'how-to-use') return <HowToUse />;
  if (route === 'contact') return <Contact />;

  if (loading) {
    return <div className="splash"><Logo width={120} /></div>;
  }
  if (!user) {
    return <Login />;
  }
  // key by uid so switching accounts fully resets the app's state
  return <Home key={user.uid} user={user} />;
}

// Tab order for swipe navigation (must match the Tabs component's order).
const TAB_ORDER = ['topups', 'pulse', 'spends', 'debts'];

// The actual app, rendered only once we know a user is signed in.
function Home({ user }) {
  // live entries from Firestore for THIS user (empty while loading)
  const { entries, add, update, remove } = useEntries(user.uid);
  const { debts, add: createDebt, settle: settleDebt, remove: removeDebt } = useDebts(user.uid);

  // months that have data, plus the current month, newest first
  const currentMk = new Date().toISOString().slice(0, 7);
  const months = [...new Set([currentMk, ...monthsPresent(entries)])].sort().reverse();
  const [month, setMonth] = useState(months[0]);
  const [tab, setTab] = useState('topups');
  const [tabDir, setTabDir] = useState(1); // +1 = new tab is to the right, -1 = left
  const [addOpen, setAddOpen] = useState(false);
  const [editEntry, setEditEntry] = useState(null);

  // Switch tab AND remember the direction, so the content can slide in from
  // the side you came from (used by both the tab bar and swipe gestures).
  function goTab(id) {
    if (id === tab) return;
    setTabDir(TAB_ORDER.indexOf(id) >= TAB_ORDER.indexOf(tab) ? 1 : -1);
    setTab(id);
  }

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
  function closeSheet() {
    // If we pushed a history entry for the sheet, go "back" to unwind it —
    // that fires the popstate handler below, which actually closes the sheet.
    if (window.history.state && window.history.state.ssSheet) {
      window.history.back();
    } else {
      setAddOpen(false);
      setEditEntry(null);
    }
  }

  // Phone/browser Back button closes the add sheet instead of leaving the app.
  useEffect(() => {
    if (!addOpen) return;
    window.history.pushState({ ssSheet: true }, '');
    const onPop = () => { setAddOpen(false); setEditEntry(null); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [addOpen]);

  // Swipe left/right to move between tabs on touch devices.
  const touchRef = useRef(null);
  function onTouchStart(e) {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e) {
    if (!touchRef.current) return;
    const t = e.changedTouches[0];
    if (!t) { touchRef.current = null; return; }
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;
    touchRef.current = null;
    // Require a clear horizontal swipe (ignore vertical scrolls and small moves).
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const i = TAB_ORDER.indexOf(tab);
    if (dx < 0 && i < TAB_ORDER.length - 1) goTab(TAB_ORDER[i + 1]); // left → next
    if (dx > 0 && i > 0) goTab(TAB_ORDER[i - 1]);                    // right → prev
  }
  async function addDebt(debt) {
    try { await createDebt(debt); }
    catch (e) { showToast('Could not save the debt — try again.', 'error'); }
  }
  async function settle(id, settledVia) {
    try { await settleDebt(id, settledVia); }
    catch (e) { showToast('Could not update — try again.', 'error'); }
  }
  async function deleteDebt(debt) {
    const ok = await confirmDialog({
      title: 'Delete debt?',
      message: `${debt.person}'s ${rupee(debt.amount)} will be permanently removed.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try { await removeDebt(debt.id); }
    catch (e) { showToast('Could not delete — try again.', 'error'); }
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

      <main className="app-main" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="layout">
          <aside className="rail">
            <PocketMeter totals={totals} monthLabel={monthLabel(month)} />
            <GivenFunds funds={funds} entries={entries} />
          </aside>

          <section className="content">
            <Tabs active={tab} onChange={goTab} />
            {/* keyed by tab so it re-mounts (and re-animates) on every switch;
                the direction class makes it slide in from the right side you
                came from. */}
            <div className={'tab-content ' + (tabDir < 0 ? 'from-left' : 'from-right')} key={tab}>
              {tab === 'topups' && <TopUps entries={entries} onEdit={startEdit} onDelete={deleteEntry} />}
              {tab === 'pulse' && <Pulse entries={entries} />}
              {tab === 'spends' && <Spends entries={entries} onEdit={startEdit} onDelete={deleteEntry} />}
              {tab === 'debts' && <Debts debts={debts} onSettle={settle} onDelete={deleteDebt} />}
            </div>
          </section>
        </div>
      </main>

      <Footer />

      <button className="fab" onClick={openAdd} aria-label="Add money">+</button>
      <AddSheet open={addOpen} onClose={closeSheet} onAdd={addEntry} onUpdate={updateEntry} onAddDebt={addDebt} funds={funds} editEntry={editEntry} tab={tab} />

      <ToastHost />
      <ConfirmHost />
    </div>
  );
}
