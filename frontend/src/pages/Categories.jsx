import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import { itemService } from '../services';
import { categoryMeta } from '../lib/categories';
import { money, count } from '../lib/format';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
                <div><dt className="stat-label">Lots</dt><dd className="num mt-1 text-lg">{count(totals.lots)}</dd></div>
                <div><dt className="stat-label">Live</dt><dd className="num mt-1 text-lg text-live">{count(totals.live)}</dd></div>
                <div><dt className="stat-label">Value</dt><dd className="num mt-1 text-lg">{money(totals.value, { compact: true })}</dd></div>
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
            <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((cat) => {
                const Icon = categoryMeta(cat.name).icon;
                return (
                  <li key={cat.name} className="bg-ink-950">
                    <Link to={`/category/${encodeURIComponent(cat.name)}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-ink-900 sm:p-7">
                      <div className="flex items-start justify-between">
                        <Icon className="h-6 w-6 text-bone-3 transition-colors group-hover:text-champagne" strokeWidth={1.4} />
                        {cat.active > 0 ? (
                          <span className="chip chip-live"><span className="dot-live" /> <span className="num">{cat.active}</span> live</span>
                        ) : (
                          <span className="chip chip-neutral">None live</span>
                        )}
                      </div>
                      <h2 className="display mt-10 text-[32px]">{cat.name}</h2>
                      <div className="mt-4 flex items-end justify-between">
                        <p className="text-sm text-bone-3">
                          <span className="num text-bone-2">{count(cat.count)}</span> {cat.count === 1 ? 'lot' : 'lots'}
                          <span className="mx-2 text-bone-4">·</span>
                          <span className="num text-champagne-hi">{money(cat.totalValue, { compact: true })}</span>
                        </p>
                        <ArrowRight className="h-4 w-4 text-bone-4 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-champagne" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Categories;
