/** Shared number, money and time formatting so every page reads the same. */

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const usdCompact = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
});
const plain = new Intl.NumberFormat('en-US');

export const money = (value, { compact = false } = {}) => {
  const n = Number(value) || 0;
  return compact && Math.abs(n) >= 100000 ? usdCompact.format(n) : usd.format(n);
};

export const count = (value) => plain.format(Number(value) || 0);

export const priceOf = (item) => item?.currentBid || item?.startingPrice || 0;

export const bidCountOf = (item) => item?.totalBids ?? item?.bids?.length ?? 0;

export const isLive = (item) => item?.status === 'active' && new Date(item?.endDate) > new Date();

const HOUR = 3600000;
const DAY = 24 * HOUR;

/** Compact "time left" label for lists: 3d 4h · 5h 12m · 41m · Ended. */
export const timeLeftLabel = (endDate, now = Date.now()) => {
  const diff = new Date(endDate).getTime() - now;
  if (!(diff > 0)) return 'Ended';
  const d = Math.floor(diff / DAY);
  const h = Math.floor((diff % DAY) / HOUR);
  const m = Math.floor((diff % HOUR) / 60000);
  // Far-off closes read as a date-like span, not a four-digit day count.
  if (d >= 365) {
    const y = Math.floor(d / 365);
    const mo = Math.floor((d % 365) / 30.44);
    return mo ? `${y}y ${mo}mo` : `${y}y`;
  }
  if (d >= 60) return `${Math.floor(d / 30.44)}mo ${Math.floor(d % 30.44)}d`;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(m, 1)}m`;
};

export const endingSoon = (endDate, now = Date.now()) => {
  const diff = new Date(endDate).getTime() - now;
  return diff > 0 && diff < 3 * HOUR;
};

/** Percentage change from the opening price, or null when there is no movement to show. */
export const changeFromOpen = (item) => {
  const open = item?.startingPrice || 0;
  const now = item?.currentBid || open;
  if (!open || now <= open) return null;
  return ((now - open) / open) * 100;
};

export const initials = (name = '') =>
  name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';

export const relativeTime = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  if (diff < 0) return 'Upcoming';
  if (diff < 60000) return 'Just now';
  if (diff < HOUR) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
  return `${Math.floor(diff / DAY)}d ago`;
};

/** Bid increments sized to the lot: three one-tap steps above the current price. */
export const bidSteps = (price) => {
  const p = Number(price) || 0;
  const base = p < 1000 ? 10 : p < 10000 ? 100 : p < 100000 ? 500 : p < 1000000 ? 2500 : 25000;
  return [base, base * 2, base * 5];
};
