import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/fx/Reveal';
import TiltCard from '../components/fx/TiltCard';
import { useItems } from '../context/ItemContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { commissionService } from '../services';
import CountUp from '../components/fx/CountUp';
import AuctionTimer from '../components/AuctionTimer';
import {
  Package, Edit, Trash2, Eye, PlusCircle, Loader2, Tag
} from 'lucide-react';
import SafeImage from '../components/SafeImage';

const ViewMyAuctions = () => {
  const { items, fetchItems, deleteItem, loading } = useItems();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [pageLoading, setPageLoading] = useState(true);
  const [settlements, setSettlements] = useState(null);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    fetchItems({ createdBy: userId, limit: 100 })
      .catch(() => {})
      .finally(() => setPageLoading(false));
    commissionService.getCommissions().then(setSettlements).catch(() => {});
  }, [userId, fetchItems]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this auction and all its bids?')) return;
    try {
      await deleteItem(id);
      addToast('Auction deleted', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  const myItems = (items || []).filter(i => (i.createdBy?._id || i.createdBy) === user?.id);

  return (
    <div className="page-container" id="my-auctions-page">
      <div className="section-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <PageHeader
            align="left"
            tone="gold"
            eyebrow={`${myItems.length} ${myItems.length === 1 ? 'item' : 'items'} listed`}
            title="My"
            accent="Auctions"
            size="md"
            flush
          />
          <Link to="/create-item" className="btn-gold">
            <PlusCircle className="w-4 h-4" /> New Auction
          </Link>
        </div>

        {settlements && settlements.count > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {[
              { label: 'Total sales', value: settlements.summary.totalRevenue, tone: 'text-text-primary' },
              { label: 'Your payout', value: settlements.summary.totalPayout, tone: 'text-neon-green' },
              { label: 'Platform commission', value: settlements.summary.totalCommission, tone: 'text-gold' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card p-5">
                <p className="text-[10px] text-text-muted uppercase tracking-[0.2em] font-bold mb-1">{stat.label}</p>
                <p className={`text-2xl font-black font-display ${stat.tone}`}>
                  <CountUp value={stat.value} prefix="$" />
                </p>
              </div>
            ))}
          </div>
        )}

        {pageLoading || loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-gold animate-spin" />
          </div>
        ) : myItems.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No Auctions Yet</h3>
            <p className="text-sm text-text-muted mb-6">Create your first auction listing</p>
            <Link to="/create-item" className="btn-gold inline-flex">
              <PlusCircle className="w-4 h-4" /> Create Auction
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myItems.map((item, i) => {
              const isActive = item.status === 'active' && new Date(item.endDate) > new Date();
              return (
                <Reveal key={item._id} y={30} delay={(i % 3) * 0.07} className="h-full">
                <TiltCard className="rounded-2xl h-full" max={4}>
                <div className="glass-card overflow-hidden group h-full hover:border-gold/25 transition-colors duration-500">
                  <div className="relative h-40 overflow-hidden">
                    <SafeImage src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg-deep/80 via-transparent" />
                    <div className="absolute top-3 left-3">
                      {isActive ? <span className="badge-green"><span className="w-1.5 h-1.5 rounded-full bg-neon-green" /> LIVE</span> : <span className="badge-danger">ENDED</span>}
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <h3 className="text-base font-semibold text-text-primary truncate">{item.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-text-muted">
                      <span className="badge-gold py-0.5"><Tag className="w-3 h-3" /> {item.category}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-text-muted uppercase">Current Bid</p>
                        <p className="text-lg font-bold gradient-text-gold font-display">${(item.currentBid || item.startingPrice)?.toLocaleString()}</p>
                      </div>
                      {isActive && <AuctionTimer endDate={item.endDate} size="sm" />}
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-glass-border">
                      <Link to={`/auction/${item._id}`} className="flex-1 btn-ghost text-xs py-2 border border-glass-border rounded-lg justify-center">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <Link to={`/update-item/${item._id}`} className="flex-1 btn-ghost text-xs py-2 border border-glass-border rounded-lg justify-center">
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button onClick={() => handleDelete(item._id)} className="btn-ghost text-xs py-2 border border-red-500/20 rounded-lg text-red-400 hover:bg-red-500/10 px-3">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                </TiltCard>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewMyAuctions;
