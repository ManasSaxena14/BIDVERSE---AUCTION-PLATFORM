import { format } from 'date-fns';
import { Gavel } from 'lucide-react';
import Avatar from './ui/Avatar';
import EmptyState from './ui/EmptyState';
import { money } from '../lib/format';

/** Bid ladder: highest first, the leader marked in champagne. */
const BidList = ({ bids = [], highlightUserId, limit }) => {
  if (!bids.length) {
    return <EmptyState icon={Gavel} title="No bids yet" body="The opening price stands until someone bids." className="!py-10" />;
  }
  const sorted = [...bids].sort((a, b) => b.amount - a.amount);
  const rows = limit ? sorted.slice(0, limit) : sorted;

  return (
    <ol className="divide-y divide-line">
      {rows.map((bid, i) => {
        const leader = i === 0;
        const mine = highlightUserId && (bid.user?._id || bid.user) === highlightUserId;
        const when = bid.updatedAt || bid.createdAt;
        return (
          <li key={bid._id} className="flex items-center gap-3 py-3">
            <span className="num w-6 text-xs text-bone-4">{String(i + 1).padStart(2, '0')}</span>
            <Avatar name={bid.user?.name || 'Bidder'} size="sm" tone={leader ? 'gold' : 'neutral'} />
            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm ${leader ? 'text-bone' : 'text-bone-2'}`}>
                {bid.user?.name || 'Bidder'}
                {mine && <span className="ml-2 text-xs text-champagne-hi">You</span>}
              </p>
              {when && <p className="num text-2xs text-bone-4">{format(new Date(when), 'd MMM, HH:mm')}</p>}
            </div>
            <div className="text-right">
              <p className={`num text-sm ${leader ? 'text-champagne-hi' : 'text-bone-2'}`}>{money(bid.amount)}</p>
              {leader && <p className="text-2xs text-up">Leading</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default BidList;
