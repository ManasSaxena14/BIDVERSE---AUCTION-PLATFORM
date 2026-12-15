import { Stagger, StaggerItem } from '../components/fx/Reveal';
import CountIn from '../components/fx/CountIn';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Package, Pencil, RefreshCw, Trash2, LineChart, Plus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import AuctionTimer from '../components/AuctionTimer';
import SafeImage from '../components/SafeImage';
import StatusChip from '../components/ui/StatusChip';
import EmptyState from '../components/ui/EmptyState';
import { useItems } from '../context/ItemContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { commissionService } from '../services';
import { money, count, isLive, bidCountOf, priceOf } from '../lib/format';

const ViewMyAuctions = () => {
  const { items, fetchItems, deleteItem, loading, error } = useItems();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [pageLoading, setPageLoading] = useState(true);
  const [settlements, setSettlements] = useState(null);
  const [show, setShow] = useState('all');

  const userId = user?.id;
  const load = useCallback(() => {
    if (!userId) return;
    setPageLoading(true);
    fetchItems({ createdBy: userId, limit: 100 })
      .catch(() => {})
      .finally(() => setPageLoading(false));
    commissionService.getCommissions().then(setSettlements).catch(() => {});
  }, [userId, fetchItems]);
  useEffect(() => load(), [load]);

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" and all its bids? This can't be undone.`)) return;
    try {
      await deleteItem(item._id);
      addToast('Auction deleted', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || "The auction wasn't deleted. Try again.", 'error');
    }
  };

  const myItems = useMemo(() => (items || []).filter((i) => (i.createdBy?._id || i.createdBy) === user?.id), [items, user?.id]);
  const liveItems = myItems.filter(isLive);
  const shown = show === 'live' ? liveItems : show === 'closed' ? myItems.filter((i) => !isLive(i)) : myItems;
  const busy = pageLoading || (loading && !myItems.length);
  const unavailable = !busy && Boolean(error) && !myItems.length;

  return (
    <div className="page" id="my-auctions-page">
      <div className="wrap">
        <PageHeader
          title="Your listings"
          description={busy ? 'Loading your lots…' : unavailable ? 'Listings unavailable right now' : `${count(myItems.length)} ${myItems.length === 1 ? 'lot' : 'lots'}, ${count(liveItems.length)} live`}
          actions={<Link to="/create-item" className="btn btn-primary"><Plus className="h-4 w-4" /> List a lot</Link>}
        />

        {settlements && settlements.count > 0 && (
          <dl className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
            {[
              ['Total sales', settlements.summary.totalRevenue, 'text-bone'],
              ['Your payout', settlements.summary.totalPayout, 'text-champagne-hi'],
              ['Platform commission', settlements.summary.totalCommission, 'text-bone-2'],
            ].map(([label, value, tone]) => (
              <div key={label} className="bg-ink-950 p-6">
                <dt className="stat-label">{label}</dt>
                <dd className={`num mt-2 text-[28px] leading-none ${tone}`}><CountIn value={value} format={(n) => money(n)} /></dd>
              </div>
            ))}
          </dl>
        )}

        {!busy && myItems.length > 0 && (
          <div className="mt-12 flex rounded border border-line-strong p-0.5 w-fit" role="group" aria-label="Show">
            {[['all', 'All', myItems.length], ['live', 'Live', liveItems.length], ['closed', 'Closed', myItems.length - liveItems.length]].map(([v, l, n]) => (
              <button key={v} onClick={() => setShow(v)} aria-pressed={show === v} className={`btn btn-sm h-8 gap-2 ${show === v ? 'bg-ink-800 text-bone' : 'text-bone-3 hover:text-bone'}`}>
                {l} <span className="num text-xs text-bone-4">{n}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6">
          {busy ? (
            <div className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20 w-full" />)}</div>
          ) : unavailable ? (
            <EmptyState tone="error" icon={RefreshCw} title="Your listings didn't load" body="The auction server can't be reached right now. Check your connection, or come back a little later." action={<button onClick={load} className="btn btn-secondary">Try again</button>} />
          ) : myItems.length === 0 ? (
            <EmptyState icon={Package} title="You haven't listed a lot yet" body="List a lot with a photo, a starting price and a closing time. Bidding opens as soon as you publish." action={<Link to="/create-item" className="btn btn-primary">List a lot</Link>} />
          ) : shown.length === 0 ? (
            <EmptyState icon={Package} title={show === 'live' ? 'Nothing live right now' : 'No closed lots yet'} body="Switch the filter to see your other lots." action={<button onClick={() => setShow('all')} className="btn btn-secondary">Show all</button>} />
          ) : (
            <Stagger as="ul" key={show} gap={0.05} className="divide-y divide-line border-y border-line">
              {shown.map((item) => {
                const live = isLive(item);
                return (
                  <StaggerItem as="li" y={16} key={item._id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 transition-colors duration-300 hover:bg-white/[0.02] sm:flex-nowrap">
                    <Link to={`/auction/${item._id}`} className="group flex min-w-0 flex-1 basis-full items-center gap-4 sm:basis-auto">
                      <div className="media h-14 w-[74px] shrink-0 rounded">
                        <SafeImage src={item.image} alt="" loading="lazy" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] text-bone transition-colors group-hover:text-champagne-hi">{item.title}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <StatusChip item={item} />
                          <span className="text-xs text-bone-3">{item.category}</span>
                        </div>
                      </div>
                    </Link>
                    <div className="pl-[90px] sm:w-24 sm:pl-0 sm:text-right">
                      <p className="price text-[15px]">{money(priceOf(item), { compact: true })}</p>
                      <p className="num text-2xs text-bone-3">{bidCountOf(item)} bids</p>
                    </div>
                    <div className="hidden w-28 text-right md:block">
                      {live ? <AuctionTimer endDate={item.endDate} size="sm" /> : <span className="text-xs text-bone-4">Closed</span>}
                    </div>
                    <div className="ml-auto flex items-center gap-0.5">
                      <Link to={`/auction/${item._id}`} className="btn btn-ghost btn-icon" aria-label={`Seller view of ${item.title}`} title="Seller view"><LineChart className="h-4 w-4" /></Link>
                      <Link to={`/update-item/${item._id}`} className="btn btn-ghost btn-icon" aria-label={`Edit ${item.title}`} title="Edit"><Pencil className="h-4 w-4" /></Link>
                      <button onClick={() => handleDelete(item)} className="btn btn-ghost btn-icon hover:!text-down" aria-label={`Delete ${item.title}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewMyAuctions;
