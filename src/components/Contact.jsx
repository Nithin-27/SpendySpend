// ============================================================
//  Contact — a standalone info page reached at #contact.
//  Has a working message form (saves to Firestore) plus direct
//  email/GitHub links. Edit the three constants with your details.
// ============================================================

import { useState } from 'react';
import Logo from './Logo';
import { sendContactMessage } from '../lib/contact';

// 👇 Replace these with your own before you share the app.
const CONTACT_EMAIL = 'ackermanfast@gmail.com';
const DEVELOPER = 'Nithin N';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!name.trim()) { setErr('Please enter your name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErr('Please enter a valid email so we can reply.');
      return;
    }
    if (message.trim().length < 5) {
      setErr('Please write a short message (at least 5 characters).');
      return;
    }
    setBusy(true);
    try {
      await sendContactMessage({ name, email, message });
      setSent(true);
    } catch {
      setErr('Could not send right now — please try again, or email us directly below.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="info-page">
      <div className="info-card">
        <a className="info-back" href="#">← Back to app</a>

        <div className="info-head">
          <Logo width={64} />
          <h1>Contact us</h1>
          <p className="info-lede">
            Found a bug, forgot your password, or just want to say hi?
            Send {DEVELOPER} a message below.
          </p>
        </div>

        <h2>Send a message</h2>
        {sent ? (
          <div className="cform-done">
            <span className="cform-check" aria-hidden="true">✓</span>
            <h3>Message sent!</h3>
            <p>Thanks, {name.trim().split(' ')[0] || 'there'} — we’ll get back to you at {email.trim()}.</p>
            <button
              className="auth-toggle"
              onClick={() => { setSent(false); setName(''); setEmail(''); setMessage(''); }}
            >
              Send another
            </button>
          </div>
        ) : (
          <form className="cform" onSubmit={submit}>
            <input
              className="auth-input" type="text" placeholder="Your name"
              value={name} onChange={(e) => setName(e.target.value)} maxLength={80}
            />
            <input
              className="auth-input" type="email" placeholder="Your email"
              value={email} onChange={(e) => setEmail(e.target.value)} maxLength={160}
              autoCapitalize="none" autoCorrect="off" spellCheck="false"
            />
            <textarea
              className="auth-input cform-text" placeholder="How can we help?"
              rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={4000}
            />
            {err && <p className="login-err">{err}</p>}
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}

        <h2>Or reach us directly</h2>
        <div className="contact-methods">
          <a className="contact-item" href={`mailto:${CONTACT_EMAIL}`}>
            <span className="ci-ic" aria-hidden="true">✉️</span>
            <span>
              <span className="ci-main">Email</span>
              <span className="ci-sub">{CONTACT_EMAIL}</span>
            </span>
          </a>
        </div>

        <h2>Forgot your password?</h2>
        <p>
          Since SpendySpend doesn’t ask for an email, we can’t auto-reset it.
          Send a message above (or email us) and we’ll help you get back in.
        </p>

        <div className="info-foot">
          <a className="info-back" href="#">← Back to app</a>
        </div>
      </div>
    </div>
  );
}
