// ============================================================
//  Login — shown when nobody is signed in. One button that
//  opens Google sign-in. On success, useAuth notices the new
//  user and App swaps over to the real app automatically.
// ============================================================

import { useState } from 'react';
import Logo from './Logo';
import { signInWithGoogle } from '../lib/auth';

export default function Login() {
  const [err, setErr] = useState('');

  async function handleSignIn() {
    setErr('');
    try {
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
      setErr('Sign-in failed or was cancelled. Please try again.');
    }
  }

  return (
    <div className="login">
      <div className="login-card">
        <Logo width={120} />
        <h1 className="login-title">Spendy<span>Spend</span></h1>
        <p className="login-sub">Know where your money actually goes.</p>

        <button className="google-btn" onClick={handleSignIn}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.8 6.1C12.2 13.3 17.6 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 3-2.2 5.5-4.7 7.2l7.3 5.7c4.3-4 6.9-9.9 6.9-17.4z" />
            <path fill="#FBBC05" d="M10.3 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.5 10.7l7.8-6.1z" />
            <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.5l-7.3-5.7c-2 1.4-4.7 2.3-8 2.3-6.4 0-11.8-3.8-13.7-9.1l-7.8 6.1C6.4 42.6 14.6 48 24 48z" />
          </svg>
          Continue with Google
        </button>

        {err && <p className="login-err">{err}</p>}
        <p className="login-fine">Your data is private to your account.</p>
      </div>
    </div>
  );
}
