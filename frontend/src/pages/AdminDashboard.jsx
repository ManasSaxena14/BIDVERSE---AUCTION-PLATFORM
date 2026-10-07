import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminService, commissionService } from '../services';
import StatsCard from '../components/StatsCard';
import PageHeader from '../components/PageHeader';
import {
  Users, Package, Gavel, DollarSign, TrendingUp, Activity,
  Shield, Crown, BarChart3, UserCheck, UserX, Trash2, Receipt, CheckCircle2,
  RefreshCw, Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState(null);
  const [users, setUsers] = useState([]);
  const [settlements, setSettlements] = useState({ commissions: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Actions refresh silently; only the first load shows the full-page spinner.
  const loadData = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      const [statsRes, actRes, usersRes, commRes] = await Promise.all([
        adminService.getStats(),
        adminService.getActivities(20),
        adminService.getAllUsers({ limit: 50 }),
        commissionService.getCommissions().catch(() => ({ commissions: [], summary: null })),
      ]);
      setStats(statsRes.stats);
      setActivities(actRes.activities);
      setUsers(usersRes.users || []);
      setSettlements({ commissions: commRes.commissions || [], summary: commRes.summary || null });
    } catch (err) {
      addToast('Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleStatus = async (userId) => {
    try {
      await adminService.toggleUserStatus(userId);
      addToast('User status updated', 'success');
      loadData({ silent: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    try {
      await adminService.deleteUser(userId);
      addToast('User deleted', 'success');
      loadData({ silent: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  const handleSettlement = async (id, status) => {
    try {
      await commissionService.updateStatus(id, status);
      addToast(status === 'paid' ? 'Settlement marked as paid' : 'Settlement cancelled', 'success');
      loadData({ silent: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update settlement', 'error');
    }
  };

  const handleForceDeleteBid = async (bidId) => {
    if (!window.confirm('Remove this bid? The auction price will be recalculated.')) return;
    try {
      await adminService.forceDeleteBid(bidId);
      addToast('Bid removed', 'success');
      loadData({ silent: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to remove bid', 'error');
    }
  };

  const handleForceDeleteItem = async (itemId) => {
    if (!window.confirm('Remove this auction and all of its bids?')) return;
    try {
      await adminService.forceDeleteItem(itemId);
      addToast('Auction removed', 'success');
      loadData({ silent: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to remove auction', 'error');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await adminService.updateUserRole(userId, role);
      addToast('Role updated', 'success');
      loadData({ silent: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  // Chart Data
  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const trendData = (stats?.monthlyTrend || []).map(t => ({
    name: monthNames[t._id.month] || t._id.month,
    revenue: t.revenue,
    count: t.count,
  }));

  const categoryData = (stats?.categoryBreakdown || []).map(c => ({
    name: c._id || 'Other',
    value: c.count,
    totalValue: c.totalValue,
  }));

  const pieColors = ['#FACC15', '#8B5CF6', '#22C55E', '#06B6D4', '#EF4444', '#F97316', '#EC4899', '#6366F1'];

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass-card p-3 text-xs">
        <p className="text-text-primary font-medium">${payload[0].value?.toLocaleString()}</p>
      </div>
    );
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'settlements', label: 'Settlements', icon: Receipt },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-container" id="admin-dashboard-page">
      <div className="section-container">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <PageHeader
            align="left"
            icon={Shield}
            eyebrow="Admin Panel"
            title="Platform"
            accent="Dashboard"
            size="md"
            flush
          />
          <button onClick={() => loadData()} className="btn-gold-outline">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 glass-card p-1 w-fit">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 ${
                  activeTab === tab.id ? 'text-gold' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="admin-tab-pill"
                    className="absolute inset-0 rounded-lg bg-gold-100 border border-gold/20"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" /> <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard icon={Users} label="Total Users" value={stats.users?.total || 0} color="purple" delay={0} />
              <StatsCard icon={Package} label="Total Auctions" value={stats.items?.total || 0} color="cyan" delay={100} />
              <StatsCard icon={Gavel} label="Total Bids" value={stats.bids?.total || 0} color="green" delay={200} />
              <StatsCard icon={DollarSign} label="Total Volume" value={stats.bids?.totalValue || 0} prefix="$" color="gold" delay={300} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              {trendData.length > 0 && (
                <div className="glass-card p-6">
                  <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Revenue Trend</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="adminGold" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FACC15" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#FACC15" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="revenue" stroke="#FACC15" fill="url(#adminGold)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Category Breakdown */}
              {categoryData.length > 0 && (
                <div className="glass-card p-6">
                  <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Category Breakdown</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                        {categoryData.map((_, i) => (
                          <Cell key={i} fill={pieColors[i % pieColors.length]} opacity={0.8} />
                        ))}
                      </Pie>
                      <Tooltip content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        return (
                          <div className="glass-card p-3 text-xs">
                            <p className="text-text-primary font-medium">{payload[0].name}</p>
                            <p className="text-text-muted">{payload[0].value} items</p>
                          </div>
                        );
                      }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-2 mt-4 justify-center">
                    {categoryData.map((c, i) => (
                      <span key={c.name} className="flex items-center gap-1 text-xs text-text-muted">
                        <span className="w-2 h-2 rounded-full" style={{ background: pieColors[i % pieColors.length] }} />
                        {c.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Top Bidders & Auctioneers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Crown className="w-4 h-4 text-gold" /> Top Bidders
                </h3>
                {(stats.topBidders || []).map((b, i) => (
                  <div key={b._id || i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/3 transition-colors">
                    <span className="text-xs font-bold text-text-muted w-5">#{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{b.name}</p>
                      <p className="text-[10px] text-text-dim">{b.totalBids} bids</p>
                    </div>
                    <span className="text-sm font-bold gradient-text-gold font-display">${b.totalAmount?.toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="glass-card p-6">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-neon-green" /> Top Auctioneers
                </h3>
                {(stats.topAuctioneers || []).map((a, i) => (
                  <div key={a._id || i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/3 transition-colors">
                    <span className="text-xs font-bold text-text-muted w-5">#{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{a.name}</p>
                      <p className="text-[10px] text-text-dim">{a.totalItems} items</p>
                    </div>
                    <span className="text-sm font-bold gradient-text-green font-display">${a.totalRevenue?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-glass-border">
              <p className="text-sm text-text-secondary">{users.length} users registered</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs text-text-muted uppercase tracking-wider">User</th>
                    <th className="text-left p-4 text-xs text-text-muted uppercase tracking-wider">Role</th>
                    <th className="text-left p-4 text-xs text-text-muted uppercase tracking-wider">Status</th>
                    <th className="text-left p-4 text-xs text-text-muted uppercase tracking-wider">Joined</th>
                    <th className="text-right p-4 text-xs text-text-muted uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-white/3 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center">
                            <span className="text-xs font-bold text-bg-deep">{u.name?.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-text-primary">{u.name}</p>
                            <p className="text-xs text-text-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="glass-input py-1 px-2 text-xs w-32"
                          disabled={u._id === user?.id}
                        >
                          <option value="bidder">Bidder</option>
                          <option value="auctioneer">Auctioneer</option>
                          <option value="superadmin">Super Admin</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <span className={u.status === 'active' ? 'badge-green' : 'badge-danger'}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-text-muted">
                        {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="p-4 text-right">
                        {u._id !== user?.id && (
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => handleToggleStatus(u._id)}
                              className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                              title={u.status === 'active' ? 'Deactivate' : 'Activate'}
                            >
                              {u.status === 'active' ? (
                                <UserX className="w-4 h-4 text-text-muted" />
                              ) : (
                                <UserCheck className="w-4 h-4 text-neon-green" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Settlements Tab */}
        {activeTab === 'settlements' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard icon={DollarSign} label="Total Sales" value={settlements.summary?.totalRevenue || 0} prefix="$" color="gold" />
              <StatsCard icon={Receipt} label="Platform Commission" value={settlements.summary?.totalCommission || 0} prefix="$" color="green" delay={100} />
              <StatsCard icon={TrendingUp} label="Seller Payouts" value={settlements.summary?.totalPayout || 0} prefix="$" color="purple" delay={200} />
              <StatsCard icon={Activity} label="Pending Settlements" value={settlements.commissions.filter((c) => c.status === 'pending').length} color="cyan" delay={300} />
            </div>

            <div className="glass-card overflow-hidden">
              <div className="p-4 border-b border-glass-border">
                <p className="text-sm text-text-secondary">
                  Settlements are created automatically when an auction with bids closes.
                </p>
              </div>
              {settlements.commissions.length === 0 ? (
                <div className="p-12 text-center text-sm text-text-muted">No settlements yet.</div>
              ) : (
                <div className="overflow-x-auto" data-lenis-prevent>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-glass-border">
                        {['Auction', 'Seller', 'Winner', 'Final bid', 'Commission', 'Payout', 'Status', ''].map((h) => (
                          <th key={h} className="text-left p-4 text-xs text-text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-glass-border">
                      {settlements.commissions.map((c) => (
                        <tr key={c._id} className="hover:bg-white/3 transition-colors">
                          <td className="p-4 text-sm text-text-primary max-w-[14rem] truncate">{c.auctionItem?.title || 'Removed auction'}</td>
                          <td className="p-4 text-sm text-text-secondary">{c.seller?.name || '-'}</td>
                          <td className="p-4 text-sm text-text-secondary">{c.winner?.name || '-'}</td>
                          <td className="p-4 text-sm font-bold text-text-primary font-display tabular-nums">${c.finalBidAmount?.toLocaleString()}</td>
                          <td className="p-4 text-sm text-gold tabular-nums">${c.commissionAmount?.toLocaleString()} <span className="text-text-dim text-xs">({c.commissionRate}%)</span></td>
                          <td className="p-4 text-sm text-neon-green tabular-nums">${c.sellerPayout?.toLocaleString()}</td>
                          <td className="p-4">
                            <span className={c.status === 'paid' ? 'badge-green' : c.status === 'cancelled' ? 'badge-danger' : 'badge-gold'}>{c.status}</span>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            {c.status === 'pending' && (
                              <div className="flex items-center gap-2 justify-end">
                                <button onClick={() => handleSettlement(c._id, 'paid')} className="btn-neon-green !px-3 !py-1.5 text-xs">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark paid
                                </button>
                                <button onClick={() => handleSettlement(c._id, 'cancelled')} className="btn-ghost !px-3 !py-1.5 text-xs">Cancel</button>
                              </div>
                            )}
                            {c.status === 'paid' && c.paidAt && (
                              <span className="text-xs text-text-muted">{format(new Date(c.paidAt), 'MMM d, yyyy')}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && activities && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Recent Auctions</h3>
              <div className="space-y-2">
                {(activities.recentItems || []).map((item) => (
                  <div key={item._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/3 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gold-100 flex items-center justify-center">
                      <Package className="w-4 h-4 text-gold" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary truncate">{item.title}</p>
                      <p className="text-[10px] text-text-dim">by {item.createdBy?.name || 'unknown'} · {item.status}</p>
                    </div>
                    <span className="text-sm font-bold gradient-text-gold font-display">${item.currentBid?.toLocaleString()}</span>
                    <button onClick={() => handleForceDeleteItem(item._id)} className="p-2 rounded-lg hover:bg-red-500/10 transition-colors" title="Remove auction">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Recent Bids</h3>
              <div className="space-y-2">
                {(activities.recentBids || []).map((bid, i) => (
                  <div key={bid._id || i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/3 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-neon-green-dim flex items-center justify-center">
                      <Gavel className="w-4 h-4 text-neon-green" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary truncate">
                        <span className="font-medium">{bid.user?.name}</span> bid on <span className="text-gold">{bid.item?.title}</span>
                      </p>
                      <p className="text-[10px] text-text-dim">
                        {bid.createdAt ? format(new Date(bid.createdAt), 'MMM d, yyyy h:mm a') : ''}
                      </p>
                    </div>
                    <span className="text-sm font-bold gradient-text-gold font-display">${bid.amount?.toLocaleString()}</span>
                    <button onClick={() => handleForceDeleteBid(bid._id)} className="p-2 rounded-lg hover:bg-red-500/10 transition-colors" title="Remove bid" aria-label="Remove bid">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
