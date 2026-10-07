import { useId } from 'react';

/**
 * BidVerse mark: a gold gavel about to strike its block, on a dark plate.
 * Pure SVG (crisp at any size, ~1KB) — replaces the 1.4MB raster logo.
 * Gradient ids are namespaced with useId so several marks can share a page.
 * The `.logo-gavel` / `.logo-spark` hooks are animated by `.logo:hover` and
 * `.logo-loop` in index.css.
 */
export const LogoMark = ({ size = 40, plate = true, loop = false, className = '', title = 'BidVerse' }) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className={`logo-mark shrink-0 ${loop ? 'logo-loop' : ''} ${className}`}
    >
      <defs>
        <linearGradient id={`${id}gold`} x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stopColor="#FFF4B8" /><stop offset="0.38" stopColor="#FACC15" /><stop offset="1" stopColor="#B45309" /></linearGradient>
        <linearGradient id={`${id}goldDark`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#CA8A04" /><stop offset="1" stopColor="#78350F" /></linearGradient>
        <linearGradient id={`${id}ring`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FDE68A" stopOpacity="0.9" /><stop offset="0.5" stopColor="#FACC15" stopOpacity="0.25" /><stop offset="1" stopColor="#CA8A04" stopOpacity="0.7" /></linearGradient>
        <radialGradient id={`${id}glow`} cx="0.5" cy="0.82" r="0.55"><stop offset="0" stopColor="#FACC15" stopOpacity="0.32" /><stop offset="1" stopColor="#FACC15" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}ebony`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2218" /><stop offset="1" stopColor="#0E0B07" /></linearGradient>
      </defs>
      {plate && (
        <>
          <rect width="64" height="64" rx="16" fill="#080808" />
          <rect width="64" height="64" rx="16" fill={`url(#${id}glow)`} />
          <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" fill="none" stroke={`url(#${id}ring)`} strokeWidth="1.5" />
        </>
      )}
      <path d="M16.5 47.5v4.2c0 2.3 6.6 4.3 15.5 4.3s15.5-2 15.5-4.3v-4.2z" fill={`url(#${id}goldDark)`} />
      <ellipse cx="32" cy="47.5" rx="15.5" ry="4.3" fill={`url(#${id}gold)`} />
      <ellipse cx="32" cy="47.5" rx="11.5" ry="2.8" fill="#0E0B07" opacity="0.55" />
      <g className="logo-spark" fill="#FFF4B8">
        <path d="M24.5 36.2l1.1 3.6 3.6 1.1-3.6 1.1-1.1 3.6-1.1-3.6-3.6-1.1 3.6-1.1z" />
      </g>
      <g className="logo-gavel">
        <rect x="31.8" y="25" width="6.4" height="25" rx="3.2" fill={`url(#${id}ebony)`} stroke="#CA8A04" strokeWidth="0.7" />
        <rect x="31.8" y="44" width="6.4" height="2.4" fill={`url(#${id}gold)`} />
        <rect x="20" y="14.5" width="30" height="13" rx="3.8" fill={`url(#${id}gold)`} />
        <rect x="25" y="14.5" width="3.4" height="13" fill={`url(#${id}goldDark)`} opacity="0.8" />
        <rect x="41.6" y="14.5" width="3.4" height="13" fill={`url(#${id}goldDark)`} opacity="0.8" />
        <rect x="22" y="15.3" width="26" height="3.4" rx="1.7" fill="#fff" opacity="0.28" />
      </g>
    </svg>
  );
};

/** Mark + wordmark lockup. Wrap in a <Link> at the call site. */
const Logo = ({ size = 40, wordmark = true, tagline = false, loop = false, className = '' }) => (
  <span className={`logo inline-flex items-center gap-3 select-none ${className}`}>
    <LogoMark size={size} loop={loop} />
    {wordmark && (
      <span className="flex flex-col leading-none">
        <span className="font-display font-black tracking-tight text-[1.4rem]">
          <span className="text-text-primary">Bid</span>
          <span className="gradient-text-gold">Verse</span>
        </span>
        {tagline && (
          <span className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.42em] text-text-muted">Premium Auctions</span>
        )}
      </span>
    )}
  </span>
);

export default Logo;
