# 💵 SpendySpend

> Know where your money *actually* goes.

A personal expense & budget tracker built around one simple idea: the money you pull out of your bank into a spending **pool**, and where it actually ends up.

---

## The idea — "the Pool"

Most trackers just list expenses. SpendySpend tracks the gap between what you *pulled out* and what you can *account for*:

```
Pulled (top-ups)  −  Spent (pocket spends + direct buys)  =  Cash still in your pocket
```

That "cash still in your pocket" number is the hero of the app — it catches the leaks.

## Features

- **Pocket Meter** — a per-month gauge of cash in pocket vs. spent.
- **Four tabs:**
  - **Top-Ups** — money pulled from the bank (a top-up with a purpose is a "direct buy" that counts as spent).
  - **Pulse** — auto-calculated monthly totals plus an all-months grand total.
  - **Spends** — daily spending, grouped by month with running totals.
  - **Debts** — a ledger of money lent & borrowed; mark it Returned/Cleared.
- **Given money** — money others entrust to you, tracked per person/purpose with how much of each is left.
- **Debts ↔ pocket** — optionally route a debt through your pocket (borrowing adds spendable cash; repaying removes it).
- **Quick add** — one `+` button: *Loaded up*, *Spent it*, or *Debt*.
- **Google sign-in** — your data is private to your account.
- **Cloud sync** — entries save to Firestore and appear on every device, instantly.
- **Installable (PWA)** — add it to your home screen; works offline.
- **Welcome moment** — greets you by name and counts up your balance with cash notes shimmering.
- **Light & dark** themes, and a **responsive** layout (phone app ↔ desktop dashboard).

## Tech stack

| Part | Choice |
|------|--------|
| Frontend | React + Vite (JavaScript) |
| Styling | Plain modern CSS (design tokens, Fraunces + Inter) |
| Auth | Firebase Authentication (Google sign-in) |
| Database | Cloud Firestore (per-user, secured by rules) |
| PWA | vite-plugin-pwa (installable + offline) |
| Hosting | Firebase Hosting |

## Running it locally

```bash
# install dependencies
npm install

# add your Firebase config
cp .env.example .env.local   # then fill in your own Firebase project's values

# start the dev server (http://localhost:5173)
npm run dev
```

The app reads its Firebase config from environment variables — see `.env.example`. To run it yourself, create your own free Firebase project, add a Web app, and put its values in `.env.local` (which is git-ignored, so it never lands in the repo). Security is enforced by the Firestore rules — each user can read/write only their own `users/{uid}/entries`.

## Project structure

```
src/
├─ App.jsx            # root: auth gate + the main app (Home)
├─ firebase.js        # connects to the Firebase project (config via .env.local)
├─ components/        # Logo, Header, Tabs, PocketMeter, EntryRow, TopUps,
│                     # Pulse, Spends, GivenFunds, Debts, AddSheet, Welcome, Login
├─ hooks/             # useAuth, useEntries, useDebts
├─ lib/               # calc (the Pool math), auth, entries & debts (Firestore)
└─ index.css, App.css # theme tokens + styles

firestore.rules       # per-user security rules (deployed with the app)
firebase.json         # Firebase Hosting + Firestore deploy config
```

## Status / roadmap

- [x] Full UI with the Pool model
- [x] Google sign-in (login / logout)
- [x] Cloud data + sync (Firestore) with per-user security rules
- [x] Given-money (per person) & debt tracking (lent / borrowed)
- [x] Installable PWA (offline support)
- [ ] Deploy live

---

*A personal project.*
