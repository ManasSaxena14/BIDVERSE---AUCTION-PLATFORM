import { memo } from 'react';
import { Link } from 'react-router-dom';
import SafeImage from './SafeImage';
import StatusChip from './ui/StatusChip';
import { money, priceOf, bidCountOf, isLive, timeLeftLabel, endingSoon } from '../lib/format';

/**
 * Lot card. Photograph leads; below it the title, then one ledger line:
 * current bid (champagne, mono) · time left · bid count. No nested boxes.
 */
const ItemCard = ({ item, priority = false }) => {
  if (!item) return null;
  const live = isLive(item);
  const soon = live && endingSoon(item.endDate);
  const bids = bidCountOf(item);

  return (
    <Link to={`/items/${item._id}`} id={`item-card-${item._id}`} className="group block rounded-lg focus-visible:outline-offset-4">
      <div className="media aspect-[4/3] rounded-lg">
        <SafeImage
          src={item.image}
          alt={item.title}
          className="zoom"
          loading={priority ? 'eager' : 'lazy'}
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <StatusChip item={item} onImage />
        </div>
      </div>

      <div className="pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-[15px] font-medium text-bone transition-colors group-hover:text-champagne-hi">{item.title}</h3>
        </div>
        <p className="mt-0.5 text-xs text-bone-3">{item.category}</p>
        <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-line pt-3">
          <span className="price text-[17px]">{money(priceOf(item), { compact: true })}</span>
          <span className="flex items-baseline gap-3 text-xs text-bone-3">
            <span className="num">{bids} {bids === 1 ? 'bid' : 'bids'}</span>
            <span className={`num ${!live ? 'text-bone-4' : soon ? 'text-down' : 'text-bone-2'}`}>{timeLeftLabel(item.endDate)}</span>
          </span>
        </div>
      </div>
    </Link>
  );
};

export const ItemCardSkeleton = () => (
  <div aria-hidden="true">
    <div className="skeleton aspect-[4/3] rounded-lg" />
    <div className="skeleton mt-4 h-4 w-3/4" />
    <div className="skeleton mt-2 h-3 w-1/4" />
    <div className="skeleton mt-4 h-5 w-full" />
  </div>
);

export default memo(ItemCard);
