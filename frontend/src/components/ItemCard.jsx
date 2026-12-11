import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Gavel } from 'lucide-react';
import SafeImage from './SafeImage';
import StatusChip from './ui/StatusChip';
import { money, priceOf, bidCountOf, isLive, timeLeftLabel, endingSoon } from '../lib/format';
import { trackPointer } from '../lib/spotlight';

/**
 * Gallery lot card. The photograph fills a portrait frame like a catalogue
 * plate; the lot's name, current bid and time left are set over a deep
 * gradient at the foot. On hover the plate lifts, the photo drifts in, a
 * champagne edge follows the cursor and the bid prompt rises.
 */
const ItemCard = ({ item, priority = false }) => {
  if (!item) return null;
  const live = isLive(item);
  const soon = live && endingSoon(item.endDate);
  const bids = bidCountOf(item);

  return (
    <Link
      to={`/items/${item._id}`}
      id={`item-card-${item._id}`}
      onMouseMove={trackPointer}
      className="lift group block rounded-2xl focus-visible:outline-offset-4"
    >
      <div className="media relative aspect-[4/5] rounded-2xl bg-ink-900">
        <SafeImage src={item.image} alt={item.title} sharp sharpWidth={960} sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" className="zoom" loading={priority ? 'eager' : 'lazy'} />

        {/* light falls from the top, the foot sinks into ink */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/50 via-transparent via-40% to-ink-950" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-ink-950 via-ink-950/85 via-45% to-transparent" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-[1100ms] ease-out group-hover:left-[130%] group-hover:opacity-100" />

        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <StatusChip item={item} onImage />
          <span className="chip chip-on-image num gap-1 !text-bone-2">
            <Gavel className="h-3 w-3" /> {bids}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 transition-transform duration-500 ease-out [text-shadow:0_1px_14px_rgba(0,0,0,0.65)] group-hover:-translate-y-1">
          <p className="text-xs font-medium text-champagne-hi">{item.category}</p>
          <h3 className="display mt-1.5 line-clamp-2 text-[25px] leading-[1.08] text-bone">{item.title}</h3>

          <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/10 pt-3.5">
            <div>
              <p className="text-[11px] text-bone-3">{live ? 'Current bid' : 'Closed at'}</p>
              <p className="price mt-0.5 text-[20px] leading-none">{money(priceOf(item), { compact: true })}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-bone-3">{live ? 'Time left' : 'Status'}</p>
              <p className={`num mt-0.5 text-sm leading-none ${!live ? 'text-bone-4' : soon ? 'animate-live-pulse text-down' : 'text-bone'}`}>
                {live ? timeLeftLabel(item.endDate) : 'Ended'}
              </p>
            </div>
          </div>

          <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-hover:grid-rows-[1fr]">
            <div className="overflow-hidden">
              <span className="mt-3.5 flex items-center justify-between rounded-lg bg-champagne px-3.5 py-2.5 text-[13px] font-semibold text-champagne-ink">
                {live ? 'Place a bid' : 'View result'} <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

/** Compact row for the list view: thumbnail, name, figures and a bid action. */
export const ItemRow = memo(({ item }) => {
  const live = isLive(item);
  const soon = live && endingSoon(item.endDate);
  return (
    <Link
      to={`/items/${item._id}`}
      onMouseMove={trackPointer}
      className="spotlight group grid grid-cols-[72px_1fr_auto] items-center gap-4 rounded-xl px-2 py-3 transition-colors duration-300 hover:bg-white/[0.025] sm:grid-cols-[96px_1fr_110px_110px_120px] sm:gap-6 sm:px-3"
    >
      <div className="media aspect-[4/3] rounded-lg">
        <SafeImage src={item.image} alt="" loading="lazy" className="zoom" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[15px] text-bone transition-colors group-hover:text-champagne-hi">{item.title}</p>
        <div className="mt-1 flex items-center gap-2">
          <StatusChip item={item} />
          <span className="truncate text-xs text-bone-3">{item.category}</span>
        </div>
      </div>
      <p className="num hidden text-right text-sm text-bone-2 sm:block">{bidCountOf(item)} {bidCountOf(item) === 1 ? 'bid' : 'bids'}</p>
      <p className={`num hidden text-right text-sm sm:block ${!live ? 'text-bone-4' : soon ? 'text-down' : 'text-bone-2'}`}>{live ? timeLeftLabel(item.endDate) : 'Ended'}</p>
      <div className="text-right">
        <p className="price text-[17px]">{money(priceOf(item), { compact: true })}</p>
        <p className="mt-1 hidden text-xs font-semibold text-champagne-hi opacity-0 transition-opacity group-hover:opacity-100 sm:block">Bid →</p>
      </div>
    </Link>
  );
});
ItemRow.displayName = 'ItemRow';

export const ItemCardSkeleton = () => <div aria-hidden="true" className="skeleton aspect-[4/5] rounded-2xl" />;

export default memo(ItemCard);
