// ============================================================
//  Logo — the SpendySpend "banknote" mark (midnight + gold).
//
//  WHAT A COMPONENT IS:
//  A React component is just a function that returns JSX
//  (HTML-like markup). Its name is Capitalized. You "use" it
//  elsewhere by writing <Logo /> like an HTML tag.
//
//  PROPS:
//  The function's argument is "props" — inputs from the parent.
//  Here we accept `width` and give it a default of 132.
//  So <Logo /> uses 132, and <Logo width={64} /> uses 64.
//
//  NOTE ON SVG-IN-JSX:
//  SVG lives right inside the markup. A few attribute names are
//  camelCased in JSX: stroke-width -> strokeWidth,
//  stop-color -> stopColor, text-anchor -> textAnchor, etc.
// ============================================================

export default function Logo({ width = 132 }) {
  // keep the note's 132x80 aspect ratio no matter the width
  const height = (width * 80) / 132;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 132 80"
      role="img"
      aria-label="SpendySpend"
    >
      <defs>
        <linearGradient id="ss-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0dc97" />
          <stop offset="0.5" stopColor="#c79a3c" />
          <stop offset="1" stopColor="#8f6418" />
        </linearGradient>
        <linearGradient id="ss-mid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#232a38" />
          <stop offset="1" stopColor="#0b0e14" />
        </linearGradient>
        {/* the fine wavy "engraving" texture of a real note */}
        <pattern id="ss-guilloche" width="15" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5 Q3.75 0 7.5 4.5 T15 4.5" fill="none" stroke="#c79a3c" strokeWidth="0.45" opacity="0.4" />
          <path d="M0 8 Q3.75 3.5 7.5 8 T15 8" fill="none" stroke="#c79a3c" strokeWidth="0.3" opacity="0.25" />
        </pattern>
      </defs>

      {/* note body + engraving */}
      <rect x="3" y="3" width="126" height="74" rx="8" fill="url(#ss-mid)" />
      <rect x="9" y="9" width="114" height="62" rx="5" fill="url(#ss-guilloche)" />

      {/* ornate borders */}
      <rect x="3" y="3" width="126" height="74" rx="8" fill="none" stroke="url(#ss-gold)" strokeWidth="2" />
      <rect x="6.5" y="6.5" width="119" height="67" rx="6" fill="none" stroke="url(#ss-gold)" strokeWidth="0.5" strokeDasharray="1 2" />
      <rect x="9" y="9" width="114" height="62" rx="5" fill="none" stroke="url(#ss-gold)" strokeWidth="1" />

      {/* corner rosettes */}
      <g stroke="url(#ss-gold)" fill="none" strokeWidth="0.8">
        <circle cx="22" cy="21" r="6" /><circle cx="22" cy="21" r="2.6" />
        <circle cx="110" cy="21" r="6" /><circle cx="110" cy="21" r="2.6" />
        <circle cx="22" cy="59" r="6" /><circle cx="22" cy="59" r="2.6" />
        <circle cx="110" cy="59" r="6" /><circle cx="110" cy="59" r="2.6" />
      </g>

      {/* portrait medallion + the serif S */}
      <ellipse cx="66" cy="40" rx="27" ry="24" fill="rgba(0,0,0,0.25)" stroke="url(#ss-gold)" strokeWidth="1" />
      <ellipse cx="66" cy="40" rx="23" ry="20.5" fill="none" stroke="url(#ss-gold)" strokeWidth="0.45" />
      <text x="66" y="54" textAnchor="middle" fontFamily="Fraunces, serif" fontWeight="900" fontSize="42" fill="url(#ss-gold)">S</text>
    </svg>
  );
}
