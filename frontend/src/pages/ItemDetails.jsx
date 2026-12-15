import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Reveal } from '../components/fx/Reveal';
import { format } from 'date-fns';
import { ChevronRight, Pencil, Trash2, Trophy, PackageX, RefreshCw, LineChart } from 'lucide-react';
import { useItems } from '../context/ItemContext';
import { useBids } from '../context/BidContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuctionTimer from '../components/AuctionTimer';
import BidList from '../components/BidList';
import BidModal from '../components/BidModal';
import PriceHistory from '../components/PriceHistory';
import SafeImage from '../components/SafeImage';
import StatusChip from '../components/ui/StatusChip';
import EmptyState from '../components/ui/EmptyState';
import AnimatedNumber from '../components/fx/AnimatedNumber';
import { money, bidSteps, changeFromOpen } from '../lib/format';
import { onReturn, shouldRefresh } from '../lib/activity';

const REFRESH_MS = 15000;

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { fetchItemById, deleteItem } = useItems();
  const { createBid, loading: bidLoading } = useBids();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [item, setItem] = useState(null);
  const [bids, setBids] = useState([]);
  const [winner, setWinner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [bidModal, setBidModal] = useState({ open: false, amount: null });
  const [showAllBids, setShowAllBids] = useState(false);

  // Silent refreshes (polling, after a bid) update in place instead of
  // flashing the skeleton or unmounting the open bid sheet.
  const loadItem = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) setLoading(true);
        const response = await fetchItemById(id);
        setItem(response.item);
        setBids(response.bids || []);
        setWinner(response.winner || null);
      } catch (err) {
        if (!silent) {
          setMissing([400, 404].includes(err.response?.status));
          setItem(null);
          addToast("This lot couldn't be loaded", 'error');
        }
      } finally {
        setLoading(false);
      }
    },
    [id, fetchItemById, addToast],
  );

  useEffect(() => {
    setItem(null);
    setBids([]);
    setWinner(null);
    setShowAllBids(false);
    loadItem();
  }, [loadItem]);

  const isActive = item?.status === 'active' && new Date(item?.endDate) > new Date();

  // Keep the floor honest: refresh a live lot while the tab is visible.
  useEffect(() => {
    if (!isActive) return undefined;
    const refresh = () => loadItem({ silent: true });
    const timer = setInterval(() => shouldRefresh() && refresh(), REFRESH_MS);
    const stopListening = onReturn(refresh);
    return () => {
      clearInterval(timer);
      stopListening();
    };
  }, [isActive, loadItem]);

  const handlePlaceBid = async (bidData) => {
    const response = await createBid(bidData);
    await loadItem({ silent: true });
    addToast(`Bid placed at ${money(bidData.amount)}`, 'success');
    return response;
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this auction? Its bids are deleted with it.')) return;
    try {
      await deleteItem(id);
      addToast('Auction deleted', 'success');
      navigate('/my-auctions');
    } catch (err) {
      addToast(err.response?.data?.message || "The auction couldn't be deleted", 'error');
    }
  };

  if (loading) {
    return (
      <div className="page wrap" aria-busy="true">
        <div className="skeleton h-4 w-64" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div className="skeleton aspect-[4/3] w-full rounded-xl" />
          <div className="space-y-4">
            <div className="skeleton h-12 w-4/5" />
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton mt-6 h-72 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!item && !missing) {
    return (
      <div className="page wrap">
        <EmptyState
          tone="error"
          icon={RefreshCw}
          title="This lot didn't load"
          body="The auction server can't be reached right now. Check your connection, or come back a little later."
          action={<button onClick={() => loadItem()} className="btn btn-secondary">Try again</button>}
        />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="page wrap">
        <EmptyState
          icon={PackageX}
          title="Lot not found"
          body="It may have been withdrawn by the seller, or the link is wrong."
          action={<Link to="/" className="btn btn-secondary">See live auctions</Link>}
        />
      </div>
    );
  }

  const current = item.currentBid || item.startingPrice || 0;
  const steps = bidSteps(current);
  const change = changeFromOpen(item);
  const isOwner = Boolean(user && item.createdBy?._id === user.id);
  const canBid = Boolean(user && (user.role === 'bidder' || user.role === 'superadmin') && isActive && !isOwner);
  const myBid = user ? bids.find((b) => (b.user?._id || b.user) === user.id) : null;
  const leaderId = bids.length ? [...bids].sort((a, b) => b.amount - a.amount)[0]?.user?._id : null;
  const iAmLeading = Boolean(myBid && leaderId === user?.id);
  const openBid = (amount = null) => setBidModal({ open: true, amount });

  return (
    <div className={`page ${canBid ? 'pb-28 lg:pb-0' : ''}`} id="item-details-page">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] text-bone-3">
          <Link to="/" className="shrink-0 hover:text-bone">Live auctions</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link to={`/category/${encodeURIComponent(item.category)}`} className="shrink-0 hover:text-bone">{item.category}</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate text-bone-2" aria-current="page">{item.title}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          {/* Photograph */}
          <div className="lg:col-start-1 lg:row-start-1">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
              className="media lens-host group aspect-[4/3] rounded-2xl"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const lens = e.currentTarget.querySelector('.lens');
                if (lens) {
                  lens.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`);
                  lens.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`);
                }
              }}
            >
              <div className="lens absolute inset-0">
                <SafeImage src={item.image} alt={item.title} loading="eager" sharp sharpWidth={2400} sizes="(min-width: 1024px) 55vw, 100vw" className="h-full w-full object-cover animate-kenburns" />
              </div>
              <span className="chip chip-on-image pointer-events-none absolute bottom-4 left-4 hidden !text-bone-2 opacity-100 transition-opacity duration-300 group-hover:opacity-0 [@media(hover:hover)]:inline-flex">Hover to inspect</span>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/40 to-transparent" />
            </motion.div>
          </div>

          {/* Bid column */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+24px)]">
              <div className="flex items-center gap-2">
                <StatusChip item={item} />
                <span className="chip chip-neutral">{item.category}</span>
              </div>
              <h1 className="display mt-4 text-[40px] sm:text-[52px]"><span className="line-mask"><span>{item.title}</span></span></h1>
              {item.createdBy && <p className="mt-3 text-sm text-bone-3">Listed by <span className="text-bone-2">{item.createdBy.name}</span></p>}

              <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1], delay: 0.15 }} className={`panel mt-8 rounded-2xl p-5 sm:p-6 ${isActive ? 'glow-border border-transparent' : ''}`} aria-label="Bidding">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="stat-label">{isActive ? 'Current bid' : winner ? 'Hammer price' : 'Closing price'}</p>
                    <p className="price mt-1.5 text-[40px] leading-none sm:text-[44px]">
                      <AnimatedNumber value={current} format={(n) => money(n)} />
                    </p>
                    <p className="mt-2.5 text-xs text-bone-3">
                      <span className="num">{bids.length}</span> {bids.length === 1 ? 'bid' : 'bids'}
                      <span className="mx-1.5 text-bone-4">·</span>
                      opened at <span className="num">{money(item.startingPrice)}</span>
                    </p>
                  </div>
                  {change != null && <span className="chip chip-up num shrink-0">+{change.toFixed(1)}%</span>}
                </div>

                {isActive && (
                  <div className="mt-6 border-t border-line pt-5">
                    <p className="stat-label mb-2.5">Closes {format(new Date(item.endDate), "EEE d MMM 'at' HH:mm")}</p>
                    <AuctionTimer endDate={item.endDate} size="lg" onExpire={() => loadItem({ silent: true })} />
                  </div>
                )}

                {myBid && isActive && (
                  <p className={`mt-5 rounded px-3 py-2 text-sm ${iAmLeading ? 'bg-up-wash text-up' : 'bg-down-wash text-down'}`}>
                    {iAmLeading ? `You're leading at ${money(myBid.amount)}` : `You've been outbid. Your bid was ${money(myBid.amount)}.`}
                  </p>
                )}

                {canBid && (
                  <div className="mt-6 space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      {steps.map((s) => (
                        <button key={s} onClick={() => openBid(current + s)} className="btn btn-secondary num text-[13px] hover:-translate-y-0.5 hover:border-champagne/50 hover:text-champagne-hi">
                          +{money(s)}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => openBid(current + steps[0])} className="btn btn-primary btn-lg w-full" id="place-bid-btn">
                      Bid {money(current + steps[0])}
                    </button>
                    <button onClick={() => openBid()} className="btn btn-ghost w-full text-[13px]">Enter a different amount</button>
                  </div>
                )}

                {!user && isActive && (
                  <Link to="/login" state={{ from: location }} className="btn btn-primary btn-lg mt-6 w-full">Sign in to bid</Link>
                )}

                {user && isActive && !canBid && !isOwner && (
                  <p className="mt-6 text-sm text-bone-3">Seller accounts can't bid. Use a bidder account to take part.</p>
                )}

                {!isActive && (
                  <div className="mt-6 border-t border-line pt-5">
                    {winner ? (
                      <div className="flex items-start gap-3">
                        <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-champagne" strokeWidth={1.6} />
                        <div>
                          <p className="text-sm text-bone">
                            {user && winner._id === user.id ? 'You won this lot' : `Won by ${winner.name}`}
                          </p>
                          <p className="text-xs text-bone-3">Winning bid <span className="num text-champagne-hi">{money(winner.amount)}</span></p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-bone-3">This auction closed without any bids.</p>
                    )}
                  </div>
                )}

                {isOwner && (
                  <div className="mt-6 border-t border-line pt-5">
                    <p className="text-sm text-bone-3">This is your lot.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link to={`/auction/${item._id}`} className="btn btn-secondary btn-sm"><LineChart className="h-3.5 w-3.5" /> Seller view</Link>
                      <Link to={`/update-item/${item._id}`} className="btn btn-secondary btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                      <button onClick={handleDelete} className="btn btn-danger btn-sm"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                    </div>
                  </div>
                )}
              </motion.section>

              <section className="mt-8" aria-labelledby="price-history-heading">
                <h2 id="price-history-heading" className="text-sm font-semibold text-bone">Price history</h2>
                <div className="mt-4">
                  <PriceHistory item={item} bids={bids} height={120} />
                </div>
              </section>
            </div>
          </div>

          {/* Description, details, bids */}
          <div className="space-y-12 lg:col-start-1 lg:row-start-2">
            <Reveal as="section" aria-labelledby="about-heading">
              <h2 id="about-heading" className="display text-3xl">About this lot</h2>
              <p className="mt-4 max-w-[65ch] whitespace-pre-line text-[15px] leading-[1.75] text-bone-2">{item.description}</p>
            </Reveal>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
              {[
                ['Category', item.category],
                ['Seller', item.createdBy?.name || '—'],
                ['Opening price', money(item.startingPrice)],
                ['Closes', format(new Date(item.endDate), 'd MMM yyyy, HH:mm')],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="stat-label">{k}</dt>
                  <dd className="mt-1 text-sm text-bone">{v}</dd>
                </div>
              ))}
            </dl>

            <section aria-labelledby="bids-heading">
              <div className="flex items-baseline justify-between">
                <h2 id="bids-heading" className="display text-3xl">Bids</h2>
                <span className="num text-sm text-bone-3">{bids.length}</span>
              </div>
              <div className="mt-4 border-t border-line">
                <BidList bids={bids} highlightUserId={user?.id} limit={showAllBids ? undefined : 8} />
              </div>
              {bids.length > 8 && (
                <button onClick={() => setShowAllBids((v) => !v)} className="btn btn-ghost btn-sm mt-3 -ml-3">
                  {showAllBids ? 'Show fewer' : `Show all ${bids.length} bids`}
                </button>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Phone: the bid action stays in reach */}
      {canBid && (
        <div id="mobile-bid-bar" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink-950/95 px-5 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="stat-label">Current bid</p>
              <p className="price text-lg leading-tight">{money(current)}</p>
            </div>
            <button onClick={() => openBid(current + steps[0])} className="btn btn-primary btn-lg">Bid {money(current + steps[0], { compact: true })}</button>
          </div>
        </div>
      )}

      <BidModal
        isOpen={bidModal.open}
        initialAmount={bidModal.amount}
        onClose={() => setBidModal({ open: false, amount: null })}
        item={item}
        currentBid={item.currentBid}
        onPlaceBid={handlePlaceBid}
        loading={bidLoading}
      />
    </div>
  );
};

export default ItemDetails;
