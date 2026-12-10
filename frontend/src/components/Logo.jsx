/**
 * BidVerse identity.
 *
 * The mark is a stencil "B": a solid stem and two half-discs, separated by
 * hairline cuts. The cuts are the hammer's fall — the moment a lot is split
 * off and sold. It is drawn on a 32-unit grid, optically centred, and uses
 * currentColor so it works on dark (champagne) and light (ink) grounds.
 *
 * The wordmark is the house serif set in widely spaced capitals, like a
 * maison's signage. Wrap either in a <Link> at the call site.
 */
export const MARK_PATHS = [
  'M9.4 4h5.5v24H9.4Z', // stem
  'M16.65 4a5.25 5.25 0 0 1 0 10.5Z', // upper bowl
  'M16.65 16a6 6 0 0 1 0 12Z', // lower bowl
];

export const LogoMark = ({ size = 26, className = 'text-champagne' }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
    {MARK_PATHS.map((d) => <path key={d} d={d} fill="currentColor" />)}
  </svg>
);

const Logo = ({ size = 26, compact = false, className = '' }) => (
  <span className={`inline-flex select-none items-center gap-2.5 ${className}`}>
    <LogoMark size={size} />
    <span
      className={`font-display font-semibold uppercase leading-none text-bone ${compact ? 'hidden sm:inline' : ''}`}
      style={{ fontSize: Math.round(size * 0.8), letterSpacing: '0.26em', marginRight: '-0.26em' }}
      translate="no"
    >
      BidVerse
    </span>
  </span>
);

export default Logo;
