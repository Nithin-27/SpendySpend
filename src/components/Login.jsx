// ============================================================
//  Login — username + password, or Google. Shown when signed out.
//  Username login uses Firebase behind the scenes (no real email).
// ============================================================

import { useState } from 'react';
import Logo from './Logo';
import Footer from './Footer';
import { signInWithGoogle, signInWithUsername, signUpWithUsername } from '../lib/auth';

function authErrorMessage(code) {
  switch (code) {
    case 'auth/email-already-in-use': return 'That username is already taken.';
    case 'auth/invalid-email': return 'That username has characters we can’t use — try another.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Wrong username or password.';
    case 'auth/weak-password': return 'Password is too weak.';
    case 'auth/too-many-requests': return 'Too many attempts — try again in a bit.';
    case 'auth/operation-not-allowed': return "Username login isn't enabled yet (turn on Email/Password in Firebase).";
    default: return 'Something went wrong. Please try again.';
  }
}

// Remembered usernames (NOT passwords) for the quick-pick list.
// Usernames aren't secret; passwords are never stored by us.
const RECENT_KEY = 'ss-usernames';
function loadRecents() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; }
}
function saveRecent(u) {
  try {
    const list = [u, ...loadRecents().filter((x) => x !== u)].slice(0, 4);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch { /* storage unavailable — no big deal */ }
}

export default function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [recents, setRecents] = useState(loadRecents);

  function pickUser(u) { setUsername(u); }
  function removeRecent(u) {
    const list = recents.filter((x) => x !== u);
    setRecents(list);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* ignore */ }
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const u = username.trim();
    if (!u) {
      setErr('Please enter a username.');
      return;
    }
    if (/\s|@/.test(u)) {
      setErr('Username can’t contain spaces or @.');
      return;
    }
    if (password.length < 6) {
      setErr('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') await signUpWithUsername(u, password);
      else await signInWithUsername(u, password);
      saveRecent(u); // remember this username for next time
      // success → useAuth notices the new user and App swaps to the app
    } catch (e2) {
      setErr(authErrorMessage(e2.code));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setErr('');
    try { await signInWithGoogle(); }
    catch { setErr('Google sign-in failed or was cancelled.'); }
  }

  return (
    <div className="login">
      <div className="login-card">
        <Logo width={110} />
        <h1 className="login-title">Spendy<span>Spend</span></h1>
        <p className="login-sub">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</p>

        <form className="auth-form" onSubmit={submit}>
          <input
            className="auth-input" type="text" placeholder="Username" value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck="false"
          />
          {mode === 'login' && recents.length > 0 && (
            <div className="recent-users">
              {recents.map((u) => (
                <span key={u} className="recent-chip">
                  <button
                    type="button" className="ru-name"
                    onClick={() => pickUser(u)} title={`Log in as ${u}`}
                  >{u}</button>
                  <button
                    type="button" className="recent-x"
                    aria-label={`Forget ${u}`}
                    onClick={() => removeRecent(u)}
                  >×</button>
                </span>
              ))}
            </div>
          )}
          <input
            className="auth-input" type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
          {err && <p className="login-err">{err}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : (mode === 'signup' ? 'Create account' : 'Log in')}
          </button>
        </form>

        <button className="auth-toggle" onClick={() => { setMode((m) => (m === 'login' ? 'signup' : 'login')); setErr(''); }}>
          {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
        </button>

        <div className="auth-divider">or</div>

        <button className="google-btn" onClick={handleGoogle}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.8 6.1C12.2 13.3 17.6 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 3-2.2 5.5-4.7 7.2l7.3 5.7c4.3-4 6.9-9.9 6.9-17.4z" />
            <path fill="#FBBC05" d="M10.3 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.5 10.7l7.8-6.1z" />
            <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.5l-7.3-5.7c-2 1.4-4.7 2.3-8 2.3-6.4 0-11.8-3.8-13.7-9.1l-7.8 6.1C6.4 42.6 14.6 48 24 48z" />
          </svg>
          Continue with Google
        </button>

        <p className="login-fine">No email needed — just remember your password. Forgot it? Contact us to reset.</p>
      </div>

      <Footer />
    </div>
  );
}
