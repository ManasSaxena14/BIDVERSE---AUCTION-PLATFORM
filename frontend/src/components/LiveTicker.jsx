import { Link } from 'react-router-dom';
import { money, priceOf, changeFromOpen } from '../lib/format';

/**
 * The saleroom board: live lots scrolling past with their current price and
 * movement since opening. Pauses on hover; still under reduced motion.
 */
const LiveTicker = ({ items = [] }) => {
  if (!items.length) return null;
  const row = (hidden) => items.map((item) => {
    const change = changeFromOpen(item);
    return (
      <Link key={item._id} to={`/items/${item._id}`} tabIndex={hidden ? -1 : undefined} className="flex shrink-0 items-center gap-3 px-6 text-[13px] transition-colors hover:text-bone">
        <span className="max-w-[18rem] truncate text-bone-2">{item.title}</span>
        <span className="price">{money(priceOf(item), { compact: true })}</span>
        {change != null && <span className="num text-up">+{change.toFixed(1)}%</span>}
      </Link>
    );
  });

  return (
    <div className="group relative border-y border-line bg-ink-900" aria-label="Live lots">
      <div className="flex items-center">
        <span className="z-10 flex h-11 shrink-0 items-center gap-2 border-r border-line bg-ink-900 pl-5 pr-4 text-xs font-medium text-live sm:pl-8">
          <span className="dot-live" aria-hidden="true" /> Live
        </span>
        <div className="fade-x flex-1 overflow-hidden">
          <div className="flex w-max animate-ticker group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]" style={{ '--ticker-duration': `${Math.max(items.length * 6, 40)}s` }}>
            <div className="flex">{row(false)}</div>
            <div className="flex" aria-hidden="true">{row(true)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTicker;
