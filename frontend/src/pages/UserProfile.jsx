import { motion } from 'framer-motion';
import CountIn from '../components/fx/CountIn';
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Gavel, RefreshCw, Undo2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useBids } from '../context/BidContext';
import { useItems } from '../context/ItemContext';
import { useToast } from '../context/ToastContext';
import GamificationBadge, { calculateBadges, calculateLevel } from '../components/GamificationBadge';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import SafeImage from '../components/SafeImage';
import { money, count } from '../lib/format';

const roleLabel = { superadmin: 'Administrator', auctioneer: 'Seller', bidder: 'Bidder' };

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="popover px-3 py-2 text-xs">
      <p className="num text-bone">{money(payload[0].value)}</p>
      <p className="text-bone-3">{payload[0].payload.count} bids · {payload[0].payload.month}</p>
    </div>
  );
};

const UserProfile = () => {
  const { user } = useAuth();
  const { bids, fetchBids, deleteBid, error: bidsError } = useBids();
  const { items, fetchItems } = useItems();
  const { addToast } = useToast();
  const [loaded, setLoaded] = useState(false);
  const userId = user?.id;

  const load = useCallback(() => {
    if (!userId) return;
    setLoaded(false);
    Promise.allSettled([
      fetchBids({ user: userId, sort: 'recent' }),
      fetchItems({ createdBy: userId, limit: 100 }),
    ]).finally(() => setLoaded(true));
  }, [userId, fetchBids, fetchItems]);
  useEffect(() => load(), [load]);

  const handleWithdraw = async (bid) => {
    if (!window.confirm(`Withdraw your ${money(bid.amount)} bid on "${bid.item?.title}"?`)) return;
    try {
      await deleteBid(bid._id);
      addToast('Bid withdrawn', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || "The bid wasn't withdrawn. Try again.", 'error');
    }
  };

  const userBids = (bids || []).filter((b) => (b.user?._id || b.user) === user?.id);
  const userItems = (items || []).filter((i) => i.createdBy?._id === user?.id || i.createdBy === user?.id);
  const totalBid = userBids.reduce((sum, b) => sum + (b.amount || 0), 0);
  const highestBid = userBids.length ? Math.max(...userBids.map((b) => b.amount || 0)) : 0;
  const leadingCount = userBids.filter((b) => {
    const live = b.item?.status === 'active' && new Date(b.item?.endDate) > new Date();
    return live && b.amount >= (b.item?.currentBid || 0);
  }).length;
  const daysSinceJoin = user?.createdAt ? Math.floor((Date.now() - new Date(user.createdAt)) / 86400000) : 0;

  const level = calculateLevel(userBids.length);
  const badges = calculateBadges({ totalBids: userBids.length, highestBid, auctionsCreated: userItems.length, daysSinceJoin, rank: 999 });

  const byMonth = {};
  userBids.forEach((b) => {
    const month = format(new Date(b.createdAt), 'MMM yy');
    if (!byMonth[month]) byMonth[month] = { month, total: 0, count: 0, t: new Date(b.createdAt).getTime() };
    byMonth[month].total += b.amount || 0;
    byMonth[month].count += 1;
  });
  const chartData = Object.values(byMonth).sort((a, b) => a.t - b.t).slice(-6);

  return (
    <div className="page" id="user-profile-page">
      <div className="wrap">
        {/* Identity */}
        <header className="flex flex-col gap-6 border-b border-line pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-5">
            <Avatar name={user?.name} size="xl" tone="gold" />
            <div className="min-w-0">
              <h1 className="display truncate text-[40px] sm:text-5xl">{user?.name}</h1>
              <p className="mt-1.5 flex flex-wrap gap-x-2 text-sm text-bone-3">
                <span className="text-champagne-hi">{roleLabel[user?.role]}</span>
                <span className="max-w-full truncate">{user?.email}</span>
                {user?.createdAt && <span>Member since {format(new Date(user.createdAt), 'MMM yyyy')}</span>}
              </p>
            </div>
          </div>
          <Link to="/edit-profile" className="btn btn-secondary shrink-0">Edit settings</Link>
        </header>

        {/* Numbers */}
        <dl className="grid grid-cols-2 gap-px border-b border-line bg-line md:grid-cols-4">
          {[
            ['Bids placed', <CountIn key="a" value={userBids.length} />],
            ['Leading now', <CountIn key="b" value={leadingCount} />],
            ['Highest bid', <CountIn key="c" value={highestBid} format={(n) => money(n, { compact: true })} />],
            ['Total bid', <CountIn key="d" value={totalBid} format={(n) => money(n, { compact: true })} />],
          ].map(([label, value]) => (
            <div key={label} className="bg-ink-950 py-7 pr-6 odd:pl-0 even:pl-6 md:pl-6 md:first:pl-0">
              <dt className="stat-label">{label}</dt>
              <dd className="stat-value">{loaded ? value : <span className="skeleton inline-block h-7 w-16 align-middle" />}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_300px] lg:gap-16">
          <div className="min-w-0 space-y-14">
            {chartData.length > 0 && (
              <section aria-labelledby="activity-heading">
                <h2 id="activity-heading" className="display text-3xl">Bidding by month</h2>
                <div className="mt-6 h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} width={56} tickFormatter={(v) => money(v, { compact: true }).replace('.0', '')} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(237,232,223,0.04)' }} />
                      <Bar dataKey="total" fill="#C9A86A" fillOpacity={0.85} radius={[3, 3, 0, 0]} maxBarSize={44} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}

            <section aria-labelledby="bids-heading">
              <div className="flex items-baseline justify-between">
                <h2 id="bids-heading" className="display text-3xl">Your bids</h2>
                {userBids.length > 10 && <span className="text-xs text-bone-3">Latest 10</span>}
              </div>
              {!loaded ? (
                <div className="mt-6 space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-16 w-full" />)}</div>
              ) : bidsError && userBids.length === 0 ? (
                <EmptyState tone="error" icon={RefreshCw} title="Your bids didn't load" body="The auction server can't be reached right now. Check your connection, or come back a little later." action={<button onClick={load} className="btn btn-secondary">Try again</button>} />
              ) : userBids.length === 0 ? (
                <EmptyState icon={Gavel} title="No bids yet" body="Your bids, and whether you're leading, will show here." action={<Link to="/" className="btn btn-secondary">See live auctions</Link>} />
              ) : (
                <ul className="mt-6 divide-y divide-line border-y border-line">
                  {userBids.slice(0, 10).map((bid) => {
                    const live = bid.item?.status === 'active' && new Date(bid.item?.endDate) > new Date();
                    const leading = bid.amount >= (bid.item?.currentBid || 0);
                    return (
                      <li key={bid._id} className="flex items-center gap-4 py-3.5">
                        <Link to={`/items/${bid.item?._id || bid.item}`} className="group flex min-w-0 flex-1 items-center gap-4">
                          <div className="media h-12 w-12 shrink-0 rounded">
                            <SafeImage src={bid.item?.image} alt="" loading="lazy" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-bone transition-colors group-hover:text-champagne-hi">{bid.item?.title || 'Lot'}</p>
                            <p className="mt-1 flex items-center gap-2">
                              {live ? (
                                <span className={`chip ${leading ? 'chip-up' : 'chip-down'}`}>{leading ? 'Leading' : 'Outbid'}</span>
                              ) : (
                                <span className="chip chip-neutral">Closed</span>
                              )}
                              <span className="num hidden text-2xs text-bone-4 sm:inline">{format(new Date(bid.updatedAt || bid.createdAt), 'd MMM yyyy, HH:mm')}</span>
                            </p>
                          </div>
                          <span className="num shrink-0 text-right text-sm text-champagne-hi">{money(bid.amount, { compact: true })}</span>
                        </Link>
                        {live ? (
                          <button onClick={() => handleWithdraw(bid)} className="btn btn-ghost btn-icon text-bone-3 hover:!text-down" aria-label={`Withdraw bid on ${bid.item?.title}`} title="Withdraw bid">
                            <Undo2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="w-10" aria-hidden="true" />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-10">
            <section aria-labelledby="level-heading">
              <h2 id="level-heading" className="text-sm font-semibold text-bone">Level</h2>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="display text-3xl">{level.name}</span>
                <span className="num text-xs text-bone-3">Level {level.level}</span>
              </div>
              {level.next ? (
                <>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-line-strong">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-champagne-lo to-champagne-hi" initial={{ width: 0 }} animate={{ width: `${Math.min((level.xp / level.next) * 100, 100)}%` }} transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1], delay: 0.3 }} />
                  </div>
                  <p className="mt-2 text-xs text-bone-3"><span className="num">{level.next - level.xp}</span> more bids to the next level</p>
                </>
              ) : (
                <p className="mt-2 text-xs text-bone-3">Highest level reached</p>
              )}
            </section>

            <section aria-labelledby="badges-heading">
              <h2 id="badges-heading" className="text-sm font-semibold text-bone">Badges</h2>
              {badges.length === 0 ? (
                <p className="mt-3 text-sm text-bone-3">Your first bid earns your first badge.</p>
              ) : (
                <div className="mt-2 divide-y divide-line">
                  {badges.map((id) => <GamificationBadge key={id} badgeId={id} variant="tile" />)}
                </div>
              )}
            </section>

            {userItems.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-bone">Selling</h2>
                <p className="mt-2 text-sm text-bone-3"><span className="num text-bone">{userItems.length}</span> {userItems.length === 1 ? 'lot' : 'lots'} listed</p>
                <Link to="/my-auctions" className="link mt-2 inline-block text-sm">Your listings</Link>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
