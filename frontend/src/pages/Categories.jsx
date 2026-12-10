import { Stagger, StaggerItem } from '../components/fx/Reveal';
import CountIn from '../components/fx/CountIn';
import { trackPointer } from '../lib/spotlight';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import SafeImage from '../components/SafeImage';
import { itemService } from '../services';
import { categoryMeta } from '../lib/categories';
import { money, count } from '../lib/format';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [covers, setCovers] = useState({});

  // The priciest live lot of each category lends the tile its photograph.
  useEffect(() => {
    itemService
      .getItems({ limit: 100, status: 'active' })
      .then((res) => {
        const best = {};
        (res.items || []).forEach((i) => {
          if (i.image && (!best[i.category] || (i.currentBid || 0) > (best[i.category].currentBid || 0))) best[i.category] = i;
        });
        setCovers(Object.fromEntries(Object.entries(best).map(([k, v]) => [k, v.image])));
      })
      .catch(() => {});
  }, []);

  // Aggregated server-side, so totals cover every auction, not just one page.
  const load = () => {
    setLoading(true);
    setError(false);
    return itemService
      .getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const sorted = [...categories].sort((a, b) => (b.active || 0) - (a.active || 0) || b.count - a.count);
  const totals = categories.reduce((t, c) => ({ lots: t.lots + (c.count || 0), live: t.live + (c.active || 0), value: t.value + (c.totalValue || 0) }), { lots: 0, live: 0, value: 0 });

  return (
    <div className="page" id="categories-page">
      <div className="wrap">
        <PageHeader
          title="Categories"
          description="Every department on the floor, with what's live in it now and the value of its lots."
          actions={
            !loading && categories.length > 0 && (
              <dl className="flex gap-8">
                <div><dt className="stat-label">Lots</dt><dd className="num mt-1 text-2xl"><CountIn value={totals.lots} /></dd></div>
                <div><dt className="stat-label">Live</dt><dd className="num mt-1 text-2xl text-live"><CountIn value={totals.live} /></dd></div>
                <div><dt className="stat-label">Value</dt><dd className="num mt-1 text-2xl"><CountIn value={totals.value} format={(n) => money(n, { compact: true })} /></dd></div>
              </dl>
            )
          }
        />

        <div className="mt-14">
          {loading ? (
            <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-48 bg-ink-950 p-6"><div className="skeleton h-6 w-1/2" /><div className="skeleton mt-16 h-4 w-3/4" /></div>)}
            </div>
          ) : error ? (
            <EmptyState tone="error" icon={RefreshCw} title="Categories didn't load" body="The auction server didn't respond." action={<button onClick={load} className="btn btn-secondary">Try again</button>} />
          ) : categories.length === 0 ? (
            <EmptyState icon={LayoutGrid} title="No categories yet" body="Categories appear as soon as the first lot is listed." action={<Link to="/" className="btn btn-secondary">See live auctions</Link>} />
          ) : (
            <Stagger as="ul" gap={0.06} className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((cat) => {
                const Icon = categoryMeta(cat.name).icon;
                return (
                  <StaggerItem as="li" y={24} key={cat.name} className="bg-ink-950">
                    <Link to={`/category/${encodeURIComponent(cat.name)}`} onMouseMove={trackPointer} className="spotlight group relative flex h-full flex-col overflow-hidden p-6 transition-colors duration-300 hover:bg-ink-900 sm:p-8">
                      {covers[cat.name] && (
                        <>
                          <SafeImage src={covers[cat.name]} alt="" sharp sharpWidth={900} loading="lazy" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.16] grayscale transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-40 group-hover:grayscale-0" />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/70 to-ink-950/30" />
                        </>
                      )}
                      <div className="relative flex items-start justify-between">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition-all duration-500 group-hover:-rotate-12 group-hover:scale-110 group-hover:border-champagne/50 group-hover:bg-champagne-wash"><Icon className="h-6 w-6 text-bone-3 transition-colors group-hover:text-champagne-hi" strokeWidth={1.4} /></span>
                        {cat.active > 0 ? (
                          <span className="chip chip-live"><span className="dot-live" /> <span className="num">{cat.active}</span> live</span>
                        ) : (
                          <span className="chip chip-neutral">None live</span>
                        )}
                      </div>
                      <h2 className="display relative mt-10 text-[34px] transition-transform duration-500 group-hover:translate-x-1">{cat.name}</h2>
                      <div className="relative mt-4 flex items-end justify-between">
                        <p className="text-sm text-bone-3">
                          <span className="num text-bone-2">{count(cat.count)}</span> {cat.count === 1 ? 'lot' : 'lots'}
                          <span className="mx-2 text-bone-4">·</span>
                          <span className="num text-champagne-hi">{money(cat.totalValue, { compact: true })}</span>
                        </p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line transition-all duration-300 group-hover:border-champagne group-hover:bg-champagne"><ArrowRight className="h-4 w-4 text-bone-4 transition-all duration-300 group-hover:-rotate-45 group-hover:text-champagne-ink" /></span>
                      </div>
                    </Link>
                  </StaggerItem>
                );
              })}
              {sorted.length % 3 !== 0 && (
                <StaggerItem as="li" y={24} className={`hidden bg-ink-950 lg:block ${sorted.length % 3 === 1 ? 'lg:col-span-2' : ''}`}>
                  <Link to="/#live-auctions" className="group flex h-full flex-col justify-between bg-gradient-to-br from-champagne-wash via-transparent to-transparent p-8 transition-colors duration-300 hover:bg-ink-900">
                    <p className="text-[13px] text-champagne">Can't decide?</p>
                    <div className="flex items-end justify-between gap-4">
                      <p className="display text-[34px] leading-tight">See every live lot</p>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-champagne text-champagne-ink transition-transform duration-300 group-hover:-rotate-45"><ArrowRight className="h-4 w-4" /></span>
                    </div>
                  </Link>
                </StaggerItem>
              )}
            </Stagger>
          )}
        </div>
      </div>
    </div>
  );
};

export default Categories;
