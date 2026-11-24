// ============================================================
//  App — the root component. Everything you see lives inside it.
//  For now it's just the branded shell: the logo, the wordmark,
//  and a placeholder where the app's content will go next.
// ============================================================

import './App.css';
import Logo from './components/Logo';   // import our own component

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <Logo width={150} />
        <h1 className="wordmark">
          Spendy<span>Spend</span>
        </h1>
        <p className="tagline">Know where your money actually goes.</p>
      </header>

      <main className="app-main">
        <p className="placeholder">
          Next up: the pocket meter and your three tabs.
        </p>
      </main>
    </div>
  );
}

export default App;
