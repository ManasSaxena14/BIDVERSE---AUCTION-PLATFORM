import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, Gavel, ArrowRight, RefreshCw } from 'lucide-react';
import { useItems } from '../context/ItemContext';
import { useAuth } from '../context/AuthContext';
import ItemCard, { ItemCardSkeleton } from '../components/ItemCard';
import LiveTicker from '../components/LiveTicker';
import Pagination from '../components/Pagination';
import SafeImage from '../components/SafeImage';
import AuctionTimer from '../components/AuctionTimer';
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
  const { items, fetchItems, loading, error } = useItems();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search');
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loadedOnce, setLoadedOnce] = useState(false);

  const load = () =>
    fetchItems(search ? { search, limit: 100, status: 'active' } : { limit: 100, status: 'active' })
      .catch(() => {})
      .finally(() => setLoadedOnce(true));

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
  const visibleItems = useMemo(
    () => (categoryFilter === 'All' ? activeItems : activeItems.filter((i) => i.category === categoryFilter)),
    [activeItems, categoryFilter],
  );
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / ITEMS_PER_PAGE));
  const pageItems = visibleItems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const featured = useMemo(
    () => [...activeItems].filter((i) => i.image).sort((a, b) => priceOf(b) - priceOf(a))[0],
    [activeItems],
  );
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

  const initialLoading = loading && !loadedOnce;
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
      <section className="wrap grid items-center gap-12 pb-16 pt-[calc(var(--nav-h)+40px)] lg:grid-cols-[1fr_1.08fr] lg:gap-16 lg:pb-20 lg:pt-[calc(var(--nav-h)+56px)]" id="hero-section">
        <div>
          <p {...rise(0)} className={`${rise(0).className} kicker flex items-center gap-2 !text-live`}>
            <span className="dot-live" aria-hidden="true" />
            {initialLoading ? 'Checking the floor…' : `${count(stats.live)} ${stats.live === 1 ? 'lot' : 'lots'} live now`}
          </p>
          <h1 {...rise(60)} className={`${rise(60).className} display mt-5 text-[56px] sm:text-[76px] xl:text-[88px]`}>
            Rare things,
            <br />
            fairly won.
          </h1>
          <p {...rise(120)} className={`${rise(120).className} mt-6 max-w-md text-base leading-relaxed text-bone-2 sm:text-[17px]`}>
            Watches, jewelry, art, collectibles and property, sold lot by lot. Every bid is public, and every lot closes on time.
          </p>
          <div {...rise(180)} className={`${rise(180).className} mt-9 flex flex-wrap gap-3`}>
            {user ? (
              <a href="#live-auctions" onClick={(e) => { e.preventDefault(); scrollToTarget('#live-auctions'); }} className="btn btn-primary btn-lg">
                Browse live lots
              </a>
            ) : (
              <Link to="/signup" className="btn btn-primary btn-lg">Start bidding</Link>
            )}
            <Link to="/how-it-works" className="btn btn-secondary btn-lg">How bidding works</Link>
          </div>

          <dl {...rise(240)} className={`${rise(240).className} mt-12 grid max-w-md grid-cols-3 border-t border-line pt-6`}>
            {[
              { label: 'Lots live', value: count(stats.live) },
              { label: 'Bids placed', value: count(stats.bids) },
              { label: 'On the floor', value: money(stats.value, { compact: true }) },
            ].map((s) => (
              <div key={s.label}>
                <dt className="stat-label">{s.label}</dt>
                <dd className="num mt-1.5 text-xl text-bone">{initialLoading ? <span className="skeleton inline-block h-6 w-14 align-middle" /> : s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Featured lot: the most valuable lot live right now */}
        <div {...rise(120)} className={`${rise(120).className} relative`}>
          {initialLoading ? (
            <div className="skeleton aspect-[5/4] w-full rounded-xl" />
          ) : featured ? (
            <Link to={`/items/${featured._id}`} className="group relative block rounded-xl" aria-label={`${featured.title}, current bid ${money(priceOf(featured))}`}>
              <div className="media aspect-[5/4] rounded-xl">
                <SafeImage src={featured.image} alt={featured.title} className="zoom" loading="eager" fetchpriority="high" />
              </div>
              <div className="absolute inset-x-3 bottom-3 rounded-lg border border-line-strong bg-ink-950/85 p-4 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-bone-2">{featured.title}</p>
                    <p className="price mt-1 text-[26px] leading-none sm:text-3xl">{money(priceOf(featured))}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="stat-label">Closes in</p>
                    <AuctionTimer endDate={featured.endDate} className="mt-1 block" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-bone-3">
                  <span className="num">{bidCountOf(featured)} bids · {featured.category}</span>
                  <span className="flex items-center gap-1.5 font-semibold text-champagne-hi">
                    View lot <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="flex aspect-[5/4] items-center justify-center rounded-xl border border-dashed border-line-strong">
              <p className="text-sm text-bone-3">No lots are live right now.</p>
            </div>
          )}
        </div>
      </section>

      {!search && <LiveTicker items={activeItems.slice(0, 14)} />}

      {/* ============ LIVE AUCTIONS ============ */}
      <section className="wrap scroll-mt-24 py-20 lg:py-24" id="live-auctions">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="display text-4xl sm:text-5xl">{search ? 'Search results' : 'Live auctions'}</h2>
            <p className="mt-2 text-sm text-bone-3">
              {initialLoading ? 'Loading lots…' : `${count(visibleItems.length)} ${visibleItems.length === 1 ? 'lot' : 'lots'}, closing soonest first`}
            </p>
          </div>
          {search && (
            <div className="flex items-center gap-2 rounded border border-line-strong bg-ink-900 py-1.5 pl-3 pr-1.5 text-sm">
              <Search className="h-4 w-4 text-bone-3" />
              <span className="max-w-[16rem] truncate text-bone">“{search}”</span>
              <button onClick={() => setSearchParams({})} aria-label="Clear search" className="btn btn-ghost h-7 w-7 px-0">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {liveCategories.length > 1 && (
          <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by category">
            {[['All', activeItems.length], ...liveCategories].map(([cat, n]) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => selectCategory(cat)}
                  aria-pressed={active}
                  className={`btn btn-sm shrink-0 gap-2 border font-medium ${
                    active ? 'border-champagne/50 bg-champagne-wash text-champagne-hi' : 'border-line-strong text-bone-2 hover:border-bone/25 hover:text-bone'
                  }`}
                >
                  {cat}
                  <span className={`num text-xs ${active ? 'text-champagne' : 'text-bone-4'}`}>{n}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-10">
          {initialLoading ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => <ItemCardSkeleton key={i} />)}
            </div>
          ) : error && !activeItems.length ? (
            <EmptyState
              tone="error"
              icon={RefreshCw}
              title="Lots didn't load"
              body="The auction server didn't respond. Your connection may have dropped."
              action={<button onClick={load} className="btn btn-secondary">Try again</button>}
            />
          ) : activeItems.length === 0 ? (
            <EmptyState
              icon={search ? Search : Gavel}
              title={search ? 'No live lots match' : 'The floor is quiet'}
              body={search ? `Nothing live matches “${search}”. Try a broader word, or browse by category.` : 'No lots are live right now. New lots open throughout the week.'}
              action={search ? <button onClick={() => setSearchParams({})} className="btn btn-secondary">Clear search</button> : <Link to="/categories" className="btn btn-secondary">Browse categories</Link>}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {pageItems.map((item, i) => (
                  <ItemCard key={item._id} item={item} priority={i < 4} />
                ))}
              </div>
              <Pagination page={currentPage} totalPages={totalPages} onChange={paginate} className="mt-14" />
            </>
          )}
        </div>
      </section>

      {/* ============ THE FLOOR: closing soon + most valuable ============ */}
      {showBoards && (
        <section className="border-y border-line bg-ink-900" id="trending-section">
          <div className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <div className="flex items-baseline justify-between">
                <h2 className="display text-3xl sm:text-4xl">Closing soon</h2>
                <span className="kicker">Time left</span>
              </div>
              <ol className="mt-6 divide-y divide-line border-y border-line">
                {closingSoon.map((item) => (
                  <li key={item._id}>
                    <Link to={`/items/${item._id}`} className="group flex items-center gap-4 py-3.5">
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
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline justify-between">
                <h2 className="display text-3xl sm:text-4xl">Highest bids</h2>
                <span className="kicker">Current bid</span>
              </div>
              <ol className="mt-6 divide-y divide-line border-y border-line">
                {mostValuable.map((item, i) => (
                  <li key={item._id}>
                    <Link to={`/items/${item._id}`} className="group flex items-center gap-4 py-3.5">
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
            </div>
          </div>
        </section>
      )}

      {/* ============ CATEGORIES ============ */}
      {!search && liveCategories.length > 0 && (
        <section className="wrap py-20 lg:py-24" id="categories-preview">
          <div className="flex items-end justify-between gap-6">
            <h2 className="display text-3xl sm:text-4xl">Browse by category</h2>
            <Link to="/categories" className="link hidden text-sm sm:inline">All categories</Link>
          </div>
          <ul className="mt-8 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {liveCategories.map(([cat, n]) => {
              const Icon = categoryMeta(cat).icon;
              return (
                <li key={cat} className="border-b border-line sm:[&:nth-child(odd)]:border-r lg:border-r lg:[&:nth-child(4n)]:border-r-0">
                  <Link to={`/category/${encodeURIComponent(cat)}`} className="group flex h-20 items-center gap-4 px-1 transition-colors hover:bg-white/[0.02] sm:px-5">
                    <Icon className="h-5 w-5 text-bone-3 transition-colors group-hover:text-champagne" strokeWidth={1.5} />
                    <span className="flex-1 text-[15px] text-bone">{cat}</span>
                    <span className="num text-xs text-bone-3">{n} live</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link to="/categories" className="link mt-6 inline-block text-sm sm:hidden">All categories</Link>
        </section>
      )}

      {/* ============ HOW IT WORKS ============ */}
      {!search && (
        <section className="border-t border-line" id="how-it-works-preview">
          <div className="wrap grid gap-12 py-20 lg:grid-cols-[0.8fr_2fr] lg:py-24">
            <div>
              <h2 className="display text-3xl sm:text-4xl">How a sale runs</h2>
              <Link to="/how-it-works" className="link mt-4 inline-block text-sm">Read the full guide</Link>
            </div>
            <ol className="grid gap-10 sm:grid-cols-3 sm:gap-8">
              {steps.map((step, i) => (
                <li key={step.title} className="border-t border-line-strong pt-5">
                  <span className="num text-sm text-champagne">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-3 text-base font-semibold text-bone">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-bone-2">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ============ GUEST CTA ============ */}
      {!user && !search && (
        <section className="wrap pb-24" id="cta-section">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-line bg-ink-900 p-8 sm:p-12 md:flex-row md:items-center">
            <div>
              <h2 className="display text-4xl sm:text-5xl">Place your first bid today</h2>
              <p className="mt-3 max-w-md text-bone-2">An account is free. Bidders bid; sellers list lots and get paid when they close.</p>
            </div>
            <div className="flex shrink-0 gap-3">
              <Link to="/signup" className="btn btn-primary btn-lg">Create an account</Link>
              <Link to="/login" className="btn btn-ghost btn-lg">Sign in</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
