import { Trophy, Award, Star, Flame, Crown, Gem, Shield, Zap } from 'lucide-react';

const BADGE_CONFIG = {
  first_bid: { icon: Zap, label: 'First bid', desc: 'Placed a first bid' },
  high_roller: { icon: Crown, label: 'High roller', desc: 'Bid over $1,000' },
  winning_streak: { icon: Flame, label: 'On a run', desc: 'Won 3 or more auctions' },
  auction_creator: { icon: Star, label: 'Seller', desc: 'Listed a first lot' },
  top_bidder: { icon: Trophy, label: 'Top bidder', desc: 'Reached #1 on the leaderboard' },
  collector: { icon: Gem, label: 'Collector', desc: 'Won 10 or more lots' },
  veteran: { icon: Shield, label: 'Regular', desc: 'Member for 30+ days' },
  elite: { icon: Award, label: 'Top five', desc: 'Top 5 bidder by volume' },
};

export const calculateBadges = (userData = {}) => {
  const badges = [];
  const { totalBids = 0, totalWins = 0, highestBid = 0, auctionsCreated = 0, daysSinceJoin = 0, rank = 999 } = userData;
  if (totalBids >= 1) badges.push('first_bid');
  if (highestBid >= 1000) badges.push('high_roller');
  if (totalWins >= 3) badges.push('winning_streak');
  if (auctionsCreated >= 1) badges.push('auction_creator');
  if (rank <= 1) badges.push('top_bidder');
  if (totalWins >= 10) badges.push('collector');
  if (daysSinceJoin >= 30) badges.push('veteran');
  if (rank <= 5) badges.push('elite');
  return badges;
};

export const calculateLevel = (totalBids = 0) => {
  if (totalBids >= 100) return { level: 6, name: 'Diamond', xp: totalBids, next: null };
  if (totalBids >= 50) return { level: 5, name: 'Platinum', xp: totalBids, next: 100 };
  if (totalBids >= 25) return { level: 4, name: 'Gold', xp: totalBids, next: 50 };
  if (totalBids >= 10) return { level: 3, name: 'Silver', xp: totalBids, next: 25 };
  if (totalBids >= 3) return { level: 2, name: 'Bronze', xp: totalBids, next: 10 };
  return { level: 1, name: 'Novice', xp: totalBids, next: 3 };
};

export const badgeInfo = (badgeId) => BADGE_CONFIG[badgeId];

/** Badge: icon plus label inline ("chip") or a labelled tile ("tile"). */
const GamificationBadge = ({ badgeId, variant = 'chip' }) => {
  const config = BADGE_CONFIG[badgeId];
  if (!config) return null;
  const { icon: Icon, label, desc } = config;

  if (variant === 'icon') {
    return (
      <span title={`${label}: ${desc}`} className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-champagne-wash text-champagne-hi">
        <Icon className="h-3 w-3" strokeWidth={2} />
        <span className="sr-only">{label}</span>
      </span>
    );
  }

  if (variant === 'tile') {
    return (
      <div className="flex items-start gap-3 py-3">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-champagne-wash text-champagne-hi">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div>
          <p className="text-sm text-bone">{label}</p>
          <p className="text-xs text-bone-3">{desc}</p>
        </div>
      </div>
    );
  }

  return (
    <span className="chip chip-gold" title={desc}>
      <Icon className="h-3 w-3" strokeWidth={2} /> {label}
    </span>
  );
};

export default GamificationBadge;
