import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, Gavel, ArrowRight, RefreshCw } from 'lucide-react';
import { useItems } from '../context/ItemContext';
import { useAuth } from '../context/AuthContext';
import LotGrid, { ViewToggle } from '../components/LotGrid';
import { motion } from 'framer-motion';
import LiveTicker from '../components/LiveTicker';
import GalleryStrip from '../components/GalleryStrip';
import Spotlight from '../components/Spotlight';
import Pagination from '../components/Pagination';
import SafeImage from '../components/SafeImage';
import HeroShowcase from '../components/HeroShowcase';
import CountIn from '../components/fx/CountIn';
import { Reveal, Stagger, StaggerItem } from '../components/fx/Reveal';
import { trackPointer } from '../lib/spotlight';
import EmptyState from '../components/ui/EmptyState';
import { categoryMeta } from '../lib/categories';
import { scrollToTarget } from '../lib/scroll';
import { money, count, priceOf, bidCountOf, isLive, timeLeftLabel, endingSoon } from '../lib/format';

const ITEMS_PER_PAGE = 12;

const steps = [
  { title: 'Open an account', body: 'Bidders bid. Sellers list lots with a starting price and a closing time.' },
  { title: 'Bid in the open', body: 'Every bid is public and timestamped. The highest bid when the clock reaches zero wins.' },
  { title: 'Settle the lot', body: 'The winner and seller are notified, and the sale is recorded with its commission.' },
];

const rise = (delay) => ({ style: { animationDelay: `${delay}ms` }, className: 'animate-rise-in' });

const Home = () => {
  const { items, fetchItems, error } = useItems();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search');
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('closing');
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem('bidverse:view') === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem('bidverse:view', v);
    } catch {
      /* storage unavailable: the choice lasts for this visit */
    }
  };
  const [loadedOnce, setLoadedOnce] = useState(false);

  // Only the newest request counts: an older one finishing first (a re-run
  // effect, a changed search) must not end the loading state early.
  const loadSeq = useRef(0);
  const load = () => {
    const seq = ++loadSeq.current;
    return fetchItems(search ? { search, limit: 100, status: 'active' } : { limit: 100, status: 'active' })
      .catch(() => {})
      .finally(() => {
        if (seq === loadSeq.current) setLoadedOnce(true);
      });
  };

  useEffect(() => {
    setCurrentPage(1);
    setCategoryFilter('All');
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, fetchItems]);

  useEffect(() => {
    if (search) scrollToTarget('#live-auctions');
  }, [search]);

  // Ordered like a saleroom: lots closing soonest first.
  const activeItems = useMemo(
    () => (items || []).filter(isLive).sort((a, b) => new Date(a.endDate) - new Date(b.endDate)),
    [items],
  );
  const liveCategories = useMemo(() => {
    const counts = activeItems.reduce((acc, i) => ({ ...acc, [i.category]: (acc[i.category] || 0) + 1 }), {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [activeItems]);
  const visibleItems = useMemo(() => {
    const list = categoryFilter === 'All' ? [...activeItems] : activeItems.filter((i) => i.category === categoryFilter);
    if (sortBy === 'price') list.sort((a, b) => priceOf(b) - priceOf(a));
    else if (sortBy === 'bids') list.sort((a, b) => bidCountOf(b) - bidCountOf(a));
    else if (sortBy === 'new') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [activeItems, categoryFilter, sortBy]);
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / ITEMS_PER_PAGE));
  const pageItems = visibleItems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const closingSoon = activeItems.slice(0, 5);
  const mostValuable = useMemo(() => [...activeItems].sort((a, b) => priceOf(b) - priceOf(a)).slice(0, 5), [activeItems]);

  const stats = useMemo(
    () => ({
      live: activeItems.length,
      bids: activeItems.reduce((sum, i) => sum + bidCountOf(i), 0),
      value: activeItems.reduce((sum, i) => sum + priceOf(i), 0),
    }),
    [activeItems],
  );

  // Until the first response arrives (success or failure), show skeletons,
  // never the empty state.
  const initialLoading = !loadedOnce;
  // Nothing loaded is not the same as nothing for sale: never show zeros when
  // the server didn't answer.
  const unavailable = Boolean(error) && !initialLoading && !activeItems.length;
  const retry = () => {
    setLoadedOnce(false);
    load();
  };
  const showBoards = !search && activeItems.length >= 4;

  const paginate = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    scrollToTarget('#live-auctions');
  };

  const selectCategory = (cat) => {
    setCategoryFilter(cat);
    setCurrentPage(1);
  };

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden" id="hero-section">
        <div className="aurora" aria-hidden="true">
          <span className="left-[-10%] top-[-20%] h-[520px] w-[520px] bg-champagne/25" />
          <span className="right-[-8%] top-[10%] h-[460px] w-[460px] bg-live/15 [animation-delay:-8s]" />
          <span className="bottom-[-30%] left-[30%] h-[420px] w-[620px] bg-champagne-lo/20 [animation-delay:-14s]" />
        </div>

        <div className="wrap relative grid items-center gap-12 pb-16 pt-[calc(var(--nav-h)+40px)] lg:grid-cols-[1fr_1.08fr] lg:gap-16 lg:pb-24 lg:pt-[calc(var(--nav-h)+64px)]">
          <div>
            <p {...rise(0)} className={`${rise(0).className} inline-flex items-center gap-2.5 rounded-full border border-live/30 bg-live/10 px-3.5 py-1.5 text-[13px] font-medium text-live`}>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-live" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
              </span>
              {initialLoading ? 'Checking the floor…' : unavailable ? 'Lots unavailable right now' : `${count(stats.live)} ${stats.live === 1 ? 'lot' : 'lots'} live now`}
            </p>
            <h1 className="display mt-6 text-[58px] sm:text-[80px] xl:text-[96px]">
              <span className="line-mask"><span style={{ animationDelay: '80ms' }}>Rare things,</span></span>
              <span className="line-mask"><span className="text-gold" style={{ animationDelay: '220ms' }}>fairly won.</span></span>
            </h1>
            <p {...rise(380)} className={`${rise(380).className} mt-6 max-w-md text-base leading-relaxed text-bone-2 sm:text-[17px]`}>
              Watches, jewelry, art, collectibles and property, sold lot by lot. Every bid is public, and every lot closes on time.
            </p>
            <div {...rise(480)} className={`${rise(480).className} mt-9 flex flex-wrap gap-3`}>
              {user ? (
                <a href="#live-auctions" onClick={(e) => { e.preventDefault(); scrollToTarget('#live-auctions'); }} className="btn btn-primary btn-lg">
                  Browse live lots
                </a>
              ) : (
                <Link to="/signup" className="btn btn-primary btn-lg">Start bidding</Link>
              )}
              {user ? (
                <Link to="/how-it-works" className="btn btn-secondary btn-lg">How bidding works</Link>
              ) : (
                <a href="#live-auctions" onClick={(e) => { e.preventDefault(); scrollToTarget('#live-auctions'); }} className="btn btn-secondary btn-lg">Browse live lots</a>
              )}
            </div>

            <dl {...rise(580)} className={`${rise(580).className} mt-12 grid max-w-md grid-cols-3 border-t border-line pt-6`}>
              {[
                { label: 'Lots live', value: stats.live, fmt: (n) => count(Math.round(n)) },
                { label: 'Bids placed', value: stats.bids, fmt: (n) => count(Math.round(n)) },
                { label: 'On the floor', value: stats.value, fmt: (n) => money(n, { compact: true }) },
              ].map((s) => (
                <div key={s.label}>
                  <dt className="stat-label">{s.label}</dt>
                  <dd className="num mt-1.5 text-2xl text-bone">
                    {initialLoading ? <span className="skeleton inline-block h-6 w-14 align-middle" /> : unavailable ? '—' : <CountIn value={s.value} format={s.fmt} />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div {...rise(200)} className={`${rise(200).className} relative`}>
            <HeroShowcase items={[...activeItems].sort((a, b) => priceOf(b) - priceOf(a))} loading={initialLoading} unavailable={unavailable} />
          </div>
        </div>
      </section>

      {!search && <LiveTicker items={activeItems.slice(0, 14)} />}

      {/* ============ LIVE AUCTIONS ============ */}
      <section className="scroll-mt-24 py-20 lg:py-28" id="live-auctions">
        <Reveal className="wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            
            <h2 className="display text-5xl sm:text-7xl">{search ? 'Search results' : 'Live auctions'}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {search && (
              <div className="flex items-center gap-2 rounded-full border border-line-strong bg-ink-900 py-1.5 pl-4 pr-1.5 text-sm">
                <Search className="h-4 w-4 text-bone-3" />
                <span className="max-w-[16rem] truncate text-bone">“{search}”</span>
                <button onClick={() => setSearchParams({})} aria-label="Clear search" className="btn btn-ghost h-7 w-7 rounded-full px-0">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <p className="flex items-center gap-2.5 rounded-full border border-line px-4 py-2 text-sm text-bone-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-live" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
              </span>
              {initialLoading ? 'Loading lots…' : unavailable ? 'Lots unavailable right now' : <><span className="num text-bone">{count(visibleItems.length)}</span> {visibleItems.length === 1 ? 'lot' : 'lots'} open for bidding</>}
            </p>
          </div>
        </Reveal>

        {/* Toolbar: sticks under the navigation while you browse */}
        <div className="sticky top-16 z-30 mt-10 border-y border-line bg-ink-950/85 backdrop-blur-xl">
          <div className="wrap flex items-center gap-4 py-3">
            <div className="no-scrollbar -ml-1 flex min-w-0 flex-1 gap-1 overflow-x-auto pl-1" role="group" aria-label="Filter by category">
              {[['All', activeItems.length], ...liveCategories].map(([cat, n]) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => selectCategory(cat)}
                    aria-pressed={active}
                    className={`relative flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors ${active ? 'text-champagne-ink' : 'text-bone-2 hover:text-bone'}`}
                  >
                    {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-champagne" transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }} />}
                    <span className="relative">{cat}</span>
                    <span className={`num relative text-xs ${active ? 'text-champagne-ink' : 'text-bone-4'}`}>{unavailable || initialLoading ? '' : n}</span>
                  </button>
                );
              })}
            </div>
            <label className="sr-only" htmlFor="home-sort">Sort lots</label>
            <select id="home-sort" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }} className="field hidden h-9 w-44 shrink-0 rounded-full text-[13px] md:block">
              <option value="closing">Closing soonest</option>
              <option value="price">Highest bid</option>
              <option value="bids">Most bids</option>
              <option value="new">Newest</option>
            </select>
            <ViewToggle value={view} onChange={changeView} />
          </div>
        </div>

        <div className="wrap mt-10">
          <select aria-label="Sort lots" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }} className="field mb-6 h-10 rounded-full text-[13px] md:hidden">
            <option value="closing">Closing soonest</option>
            <option value="price">Highest bid</option>
            <option value="bids">Most bids</option>
            <option value="new">Newest</option>
          </select>
          {unavailable ? (
            <EmptyState
              tone="error"
              icon={RefreshCw}
              title="Lots didn't load"
              body="The auction server can't be reached right now. Check your connection, or come back a little later."
              action={<button onClick={retry} className="btn btn-secondary">Try again</button>}
            />
          ) : !initialLoading && activeItems.length === 0 ? (
            <EmptyState
              icon={search ? Search : Gavel}
              title={search ? 'No live lots match' : 'The floor is quiet'}
              body={search ? `Nothing live matches “${search}”. Try a broader word, or browse by category.` : 'No lots are live right now. New lots open throughout the week.'}
              action={search ? <button onClick={() => setSearchParams({})} className="btn btn-secondary">Clear search</button> : <Link to="/categories" className="btn btn-secondary">Browse categories</Link>}
            />
          ) : (
            <>
              <LotGrid items={pageItems} view={view} loading={initialLoading} animateKey={`${categoryFilter}-${currentPage}-${sortBy}`} />
              {!initialLoading && <Pagination page={currentPage} totalPages={totalPages} onChange={paginate} className="mt-14" />}
            </>
          )}
        </div>
      </section>

      {/* ============ THE FLOOR: closing soon + most valuable ============ */}
      {showBoards && (
        <section className="offscreen-lazy border-y border-line bg-ink-900" id="trending-section">
          <div className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:gap-16">
            <Reveal className="min-w-0">
              <div className="flex items-baseline justify-between">
                <h2 className="display text-3xl sm:text-4xl">Closing soon</h2>
                <span className="kicker">Time left</span>
              </div>
              <ol className="mt-6 divide-y divide-line border-y border-line">
                {closingSoon.map((item) => (
                  <li key={item._id}>
                    <Link to={`/items/${item._id}`} className="group flex items-center gap-4 py-3.5 transition-[padding,background-color] duration-300 hover:bg-white/[0.025] hover:pl-2">
                      <div className="media h-12 w-12 shrink-0 rounded">
                        <SafeImage src={item.image} alt="" loading="lazy" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-bone transition-colors group-hover:text-champagne-hi">{item.title}</p>
                        <p className="price text-[13px]">{money(priceOf(item), { compact: true })}</p>
                      </div>
                      <span className={`num text-sm ${endingSoon(item.endDate) ? 'text-down' : 'text-bone-2'}`}>{timeLeftLabel(item.endDate)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal className="min-w-0" delay={0.12}>
              <div className="flex items-baseline justify-between">
                <h2 className="display text-3xl sm:text-4xl">Highest bids</h2>
                <span className="kicker">Current bid</span>
              </div>
              <ol className="mt-6 divide-y divide-line border-y border-line">
                {mostValuable.map((item, i) => (
                  <li key={item._id}>
                    <Link to={`/items/${item._id}`} className="group flex items-center gap-4 py-3.5 transition-[padding,background-color] duration-300 hover:bg-white/[0.025] hover:pl-2">
                      <span className="num w-6 text-sm text-bone-4">{String(i + 1).padStart(2, '0')}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-bone transition-colors group-hover:text-champagne-hi">{item.title}</p>
                        <p className="text-xs text-bone-3"><span className="num">{bidCountOf(item)}</span> bids · {item.category}</p>
                      </div>
                      <span className="price text-[15px]">{money(priceOf(item), { compact: true })}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>
      )}

      {!search && <Spotlight items={activeItems} signedIn={Boolean(user)} />}

      {!search && <GalleryStrip items={[...activeItems].sort((a, b) => priceOf(b) - priceOf(a))} />}

      {/* ============ CATEGORIES ============ */}
      {!search && liveCategories.length > 0 && (
        <section className="offscreen-lazy wrap py-20 lg:py-24" id="categories-preview">
          <Reveal className="flex items-end justify-between gap-6">
            <h2 className="display text-3xl sm:text-5xl">Browse by category</h2>
            <Link to="/categories" className="link hidden text-sm sm:inline">All categories</Link>
          </Reveal>
          <Stagger as="ul" gap={0.05} className="mt-8 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {liveCategories.map(([cat, n]) => {
              const Icon = categoryMeta(cat).icon;
              return (
                <StaggerItem as="li" y={16} key={cat} className="border-b border-line sm:[&:nth-child(odd)]:border-r lg:border-r lg:[&:nth-child(4n)]:border-r-0">
                  <Link to={`/category/${encodeURIComponent(cat)}`} onMouseMove={trackPointer} className="spotlight group flex h-24 items-center gap-4 px-1 sm:px-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:border-champagne/50 group-hover:bg-champagne-wash">
                      <Icon className="h-[18px] w-[18px] text-bone-3 transition-colors group-hover:text-champagne-hi" strokeWidth={1.5} />
                    </span>
                    <span className="flex-1 text-[15px] text-bone">{cat}</span>
                    <span className="num text-xs text-bone-3 transition-colors group-hover:text-live">{n} live</span>
                    <ArrowRight className="h-4 w-4 -translate-x-2 text-champagne opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
          <Link to="/categories" className="link mt-6 inline-block text-sm sm:hidden">All categories</Link>
        </section>
      )}

      {/* ============ HOW IT WORKS ============ */}
      {!search && (
        <section className="offscreen-lazy border-t border-line" id="how-it-works-preview">
          <div className="wrap grid gap-12 py-20 lg:grid-cols-[0.8fr_2fr] lg:py-24">
            <Reveal>
              <h2 className="display text-3xl sm:text-5xl">How a sale runs</h2>
              <Link to="/how-it-works" className="link mt-4 inline-block text-sm">Read the full guide</Link>
            </Reveal>
            <Stagger as="ol" gap={0.15} className="grid gap-10 sm:grid-cols-3 sm:gap-8">
              {steps.map((step, i) => (
                <StaggerItem as="li" key={step.title} className="group relative pt-5">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
                  <span aria-hidden="true" className="absolute left-0 top-0 h-px w-0 bg-champagne transition-all duration-700 group-hover:w-full" />
                  <span className="display text-5xl text-champagne/80">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-3 text-base font-semibold text-bone">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-bone-2">{step.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* ============ GUEST CTA ============ */}
      {!user && !search && (
        <section className="offscreen-lazy wrap pb-24" id="cta-section">
          <Reveal className="glow-border relative overflow-hidden rounded-2xl">
          <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-2xl p-8 sm:p-14 md:flex-row md:items-center">
            <div className="aurora" aria-hidden="true">
              <span className="-left-20 -top-32 h-80 w-80 bg-champagne/20" />
              <span className="-bottom-40 right-0 h-80 w-96 bg-live/10 [animation-delay:-6s]" />
            </div>
            <div className="relative">
              <h2 className="display text-4xl sm:text-6xl">Place your first bid today</h2>
              <p className="mt-3 max-w-md text-bone-2">An account is free. Bidders bid; sellers list lots and get paid when they close.</p>
            </div>
            <div className="relative flex shrink-0 gap-3">
              <Link to="/signup" className="btn btn-primary btn-lg">Create an account</Link>
              <Link to="/login" className="btn btn-ghost btn-lg">Sign in</Link>
            </div>
          </div>
          </Reveal>
        </section>
      )}
    </div>
  );
};

export default Home;
