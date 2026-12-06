// ============================================================
//  Footer — a credit line plus links to the info pages.
//  The links are plain hash anchors (#how-to-use, #contact);
//  App.jsx watches the hash and swaps in the right page.
// ============================================================

/* global __BUILD_ID__ */

// Change this to whatever name/handle you want shown.
const DEVELOPER = 'Nithin N';

// Baked in at build time by Vite (see vite.config.js). Lets you confirm a
// fresh deploy actually loaded — the stamp changes with every build.
const BUILD_ID = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';

export default function Footer() {
  return (
    <footer className="app-footer">
      <span className="footer-dev">
        Developed by <strong>{DEVELOPER}</strong>
      </span>
      <nav className="footer-links" aria-label="More pages">
        <a href="#how-to-use">How to use</a>
        <span className="footer-sep" aria-hidden="true">·</span>
        <a href="#contact">Contact us</a>
      </nav>
      <span className="footer-build" title="Build version">v{BUILD_ID}</span>
    </footer>
  );
}
