// ============================================================
//  HowToUse — a standalone info page reached at #how-to-use.
//  "← Back to app" clears the hash, which returns you to the app.
// ============================================================

import Logo from './Logo';

export default function HowToUse() {
  return (
    <div className="info-page">
      <div className="info-card">
        <a className="info-back" href="#">← Back to app</a>

        <div className="info-head">
          <Logo width={64} />
          <h1>How to use SpendySpend</h1>
          <p className="info-lede">
            SpendySpend works like a real pocket. You pull money in, your spends
            come out, and what’s left is the cash you’re actually carrying.
          </p>
        </div>

        <h2>The idea in one line</h2>
        <p>
          <strong>Pulled − Spent = Cash still in pocket.</strong> Every top-up
          adds to your pocket; every spend takes from it. The meter always shows
          what’s left for the month.
        </p>

        <h2>Adding money</h2>
        <p>Tap the <strong>+</strong> button and pick what happened:</p>

        <div className="info-step">
          <span className="n">1</span>
          <div>
            <h3>Loaded up</h3>
            <p>Money you pulled into your pocket (from your bank, salary, etc.).
            It increases your available cash.</p>
          </div>
        </div>
        <div className="info-step">
          <span className="n">2</span>
          <div>
            <h3>Spent it</h3>
            <p>Money that left your pocket. Give it a purpose and it shows up in
            your daily spends.</p>
          </div>
        </div>
        <div className="info-step">
          <span className="n">3</span>
          <div>
            <h3>Direct buy</h3>
            <p>Bought something straight from your account without pocketing the
            cash first? A top-up <em>with</em> a purpose counts as both a pull and
            a spend — so your numbers stay honest.</p>
          </div>
        </div>

        <h2>The tabs</h2>
        <p><strong>Top-ups</strong> — every bit of money you pulled in, grouped by month.</p>
        <p><strong>Monthly Pulse</strong> — auto-calculated totals for each month, plus an all-time grand total.</p>
        <p><strong>Spends</strong> — a day-by-day breakdown of where the money went, with running totals.</p>
        <p><strong>Debts</strong> — money you lent or borrowed. Mark it Returned/Cleared when it’s settled, and choose whether it moves through your pocket or a separate account.</p>

        <h2>Given money</h2>
        <p>
          Holding cash that belongs to someone else (a friend’s share, a pooled
          fund)? Track it per person so you always know how much of your pocket
          isn’t really yours.
        </p>

        <h2>Editing &amp; more</h2>
        <p>Tap the <strong>⋮</strong> on any entry to edit or delete it. Your name
        (top-left) is editable — tap the ✎. Use the account menu to switch accounts
        or sign out. Everything syncs to the cloud, so it’s there on every device
        you log in from.</p>

        <div className="info-foot">
          <a className="info-back" href="#">← Back to app</a>
        </div>
      </div>
    </div>
  );
}
