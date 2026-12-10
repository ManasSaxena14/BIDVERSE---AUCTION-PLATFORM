import { initials } from '../../lib/format';

const sizes = { sm: 'h-7 w-7 text-[11px]', md: 'h-9 w-9 text-xs', lg: 'h-14 w-14 text-base', xl: 'h-20 w-20 text-xl' };

/** Monogram avatar: no photos are stored for users, so initials on a quiet plate. */
const Avatar = ({ name, size = 'md', tone = 'neutral', className = '' }) => (
  <span
    aria-hidden="true"
    className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${
      tone === 'gold' ? 'bg-champagne text-champagne-ink' : 'bg-ink-800 text-bone-2 ring-1 ring-inset ring-line-strong'
    } ${className}`}
  >
    {initials(name)}
  </span>
);

export default Avatar;
