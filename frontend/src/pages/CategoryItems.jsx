import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Package, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import LotGrid, { ViewToggle } from '../components/LotGrid';
import EmptyState from '../components/ui/EmptyState';
import { useItems } from '../context/ItemContext';
import { scrollToTarget } from '../lib/scroll';
import { isLive, count } from '../lib/format';

const PER_PAGE = 12;

const CategoryItems = () => {
  const { categoryName } = useParams();
  const name = decodeURIComponent(categoryName);
  const { items, fetchItems, loading, error } = useItems();
  const [sortBy, setSortBy] = useState('latest');
  const [show, setShow] = useState('all');
  const [page, setPage] = useState(1);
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
      /* ignore */
    }
  };
  const [loadedOnce, setLoadedOnce] = useState(false);

  const load = useCallback(() => {
    setLoadedOnce(false);
    fetchItems({ category: categoryName, limit: 100 }).catch(() => {}).finally(() => setLoadedOnce(true));
    setPage(1);
  }, [categoryName, fetchItems]);
  useEffect(() => load(), [load]);

  const liveCount = (items || []).filter(isLive).length;
  const sortedItems = useMemo(() => {
    const list = (items || []).filter((i) => (show === 'live' ? isLive(i) : true));
    return list.sort((a, b) => {
      if (sortBy === 'price_asc') return (a.currentBid || 0) - (b.currentBid || 0);
      if (sortBy === 'price_desc') return (b.currentBid || 0) - (a.currentBid || 0);
      if (sortBy === 'ending') return (isLive(b) - isLive(a)) || new Date(a.endDate) - new Date(b.endDate);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [items, sortBy, show]);

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / PER_PAGE));
  const pageItems = sortedItems.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const changePage = (next) => {
    if (next < 1 || next > totalPages) return;
    setPage(next);
    scrollToTarget('#category-items-page', 0);
  };
  const busy = loading || !loadedOnce;
  const unavailable = !busy && Boolean(error);

  return (
    <div className="page" id="category-items-page">
      <div className="wrap">
        <Link to="/categories" className="inline-flex items-center gap-1 text-[13px] text-bone-3 hover:text-bone">
          <ChevronLeft className="h-3.5 w-3.5" /> Categories
        </Link>
        <PageHeader
          className="mt-5"
          title={name}
          description={busy ? 'Loading lots…' : unavailable ? 'Lots unavailable right now' : `${count((items || []).length)} lots, ${count(liveCount)} live now`}
          actions={
            <>
              <div className="flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Show">
                {[['all', 'All'], ['live', 'Live only']].map(([v, l]) => (
                  <button key={v} onClick={() => { setShow(v); setPage(1); }} aria-pressed={show === v} className={`btn btn-sm h-8 rounded-full ${show === v ? 'bg-ink-800 text-bone' : 'text-bone-3 hover:text-bone'}`}>{l}</button>
                ))}
              </div>
              <label className="sr-only" htmlFor="sort-select">Sort lots</label>
              <select id="sort-select" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} className="field h-9 w-48 rounded-full text-[13px]">
                <option value="latest">Newest first</option>
                <option value="ending">Closing soonest</option>
                <option value="price_desc">Price, high to low</option>
                <option value="price_asc">Price, low to high</option>
              </select>
              <ViewToggle value={view} onChange={changeView} />
            </>
          }
        />

        <div className="mt-12">
          {busy ? (
            <LotGrid items={[]} loading />
          ) : unavailable ? (
            <EmptyState tone="error" icon={RefreshCw} title="Lots didn't load" body="The auction server can't be reached right now. Check your connection, or come back a little later." action={<button onClick={load} className="btn btn-secondary">Try again</button>} />
          ) : sortedItems.length === 0 ? (
            <EmptyState
              icon={Package}
              title={show === 'live' ? `Nothing live in ${name}` : `No lots in ${name} yet`}
              body={show === 'live' ? 'Every lot in this category has closed. Show all lots to see results.' : 'Lots appear here as soon as a seller lists one.'}
              action={show === 'live' ? <button onClick={() => setShow('all')} className="btn btn-secondary">Show all lots</button> : <Link to="/categories" className="btn btn-secondary">Other categories</Link>}
            />
          ) : (
            <LotGrid items={pageItems} view={view} animateKey={`${sortBy}-${show}-${page}`} />
          )}
        </div>
        {!busy && !unavailable && <Pagination page={page} totalPages={totalPages} onChange={changePage} className="mt-14" />}
      </div>
    </div>
  );
};

export default CategoryItems;
