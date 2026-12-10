import { motion } from 'framer-motion';
import CountIn from '../components/fx/CountIn';
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminService, commissionService } from '../services';
import PageHeader from '../components/PageHeader';
import Tabs from '../components/ui/Tabs';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import { UserCheck, UserX, Trash2, Check, RefreshCw, Receipt } from 'lucide-react';
import { money, count } from '../lib/format';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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
      addToast("Admin data didn't load. Try refreshing.", 'error');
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
    if (!window.confirm("Delete this user and all their data? This can't be undone.")) return;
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

  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const trendData = (stats?.monthlyTrend || []).map((t) => ({
    name: monthNames[t._id.month] || t._id.month,
    revenue: t.revenue,
    count: t.count,
  }));
  const categoryData = (stats?.categoryBreakdown || [])
    .map((c) => ({ name: c._id || 'Other', value: c.count, totalValue: c.totalValue }))
    .sort((a, b) => b.value - a.value);
  const categoryMax = Math.max(1, ...categoryData.map((c) => c.value));
  const pending = settlements.commissions.filter((c) => c.status === 'pending').length;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users', count: users.length },
    { id: 'settlements', label: 'Settlements', count: pending || undefined },
    { id: 'activity', label: 'Activity' },
  ];

  if (loading) {
    return (
      <div className="page wrap" aria-busy="true">
        <div className="skeleton h-12 w-72" />
        <div className="skeleton mt-10 h-11 w-96 max-w-full" />
        <div className="mt-10 grid gap-px sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-none" />)}</div>
        <div className="skeleton mt-8 h-72 w-full" />
      </div>
    );
  }

  const statusChip = (status) => (
    <span className={`chip ${status === 'paid' || status === 'active' ? 'chip-up' : status === 'cancelled' || status === 'inactive' ? 'chip-down' : 'chip-gold'}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );

  return (
    <div className="page" id="admin-dashboard-page">
      <div className="wrap">
        <PageHeader
          title="Admin"
          description="Users, auctions, bids and settlements across the platform."
          actions={<button onClick={() => loadData()} className="btn btn-secondary"><RefreshCw className="h-4 w-4" /> Refresh</button>}
        />

        <Tabs id="admin" tabs={tabs} value={activeTab} onChange={setActiveTab} className="mt-10" />

        {/* ============ OVERVIEW ============ */}
        {activeTab === 'overview' && stats && (
          <div className="mt-10 space-y-14">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
              {[
                ['Users', <CountIn key="u" value={stats.users?.total || 0} />],
                ['Auctions', <CountIn key="a" value={stats.items?.total || 0} />],
                ['Bids', <CountIn key="b" value={stats.bids?.total || 0} />],
                ['Bid volume', <CountIn key="v" value={stats.bids?.totalValue || 0} format={(n) => money(n, { compact: true })} />],
              ].map(([label, value]) => (
                <div key={label} className="bg-ink-950 p-6">
                  <dt className="stat-label">{label}</dt>
                  <dd className="num mt-2 text-[30px] leading-none text-bone">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr]">
              <section aria-labelledby="trend-heading" className="min-w-0">
                <h2 id="trend-heading" className="display text-3xl">Bid volume by month</h2>
                {trendData.length > 0 ? (
                  <div className="mt-6 h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trendData} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} width={64} tickFormatter={(v) => money(v, { compact: true })} />
                        <Tooltip
                          cursor={{ fill: 'rgba(237,232,223,0.04)' }}
                          content={({ active, payload }) =>
                            active && payload?.length ? (
                              <div className="popover px-3 py-2 text-xs">
                                <p className="num text-bone">{money(payload[0].value)}</p>
                                <p className="text-bone-3">{payload[0].payload.count} bids · {payload[0].payload.name}</p>
                              </div>
                            ) : null
                          }
                        />
                        <Bar dataKey="revenue" fill="#C9A86A" fillOpacity={0.85} radius={[3, 3, 0, 0]} maxBarSize={44} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="mt-6 text-sm text-bone-3">No bids yet.</p>
                )}
              </section>

              {categoryData.length > 0 && (
                <section aria-labelledby="cat-heading">
                  <h2 id="cat-heading" className="display text-3xl">Auctions by category</h2>
                  <ul className="mt-6 space-y-3.5">
                    {categoryData.map((c) => (
                      <li key={c.name}>
                        <div className="flex items-baseline justify-between text-sm">
                          <span className="text-bone-2">{c.name}</span>
                          <span className="num text-bone">{c.value}<span className="ml-2 text-xs text-bone-3">{money(c.totalValue, { compact: true })}</span></span>
                        </div>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
                          <motion.div className="h-full rounded-full bg-gradient-to-r from-champagne-lo to-champagne-hi" initial={{ width: 0 }} whileInView={{ width: `${(c.value / categoryMax) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="grid gap-14 lg:grid-cols-2">
              {[
                { title: 'Top bidders', rows: (stats.topBidders || []).map((b) => ({ key: b._id, name: b.name, meta: `${b.totalBids} bids`, value: b.totalAmount })) },
                { title: 'Top sellers', rows: (stats.topAuctioneers || []).map((a) => ({ key: a._id, name: a.name, meta: `${a.totalItems} lots`, value: a.totalRevenue })) },
              ].map((list) => (
                <section key={list.title}>
                  <h2 className="display text-3xl">{list.title}</h2>
                  {list.rows.length === 0 ? (
                    <p className="mt-6 text-sm text-bone-3">Nobody yet.</p>
                  ) : (
                    <ol className="mt-6 divide-y divide-line border-y border-line">
                      {list.rows.map((r, i) => (
                        <li key={r.key || i} className="flex items-center gap-4 py-3">
                          <span className="num w-6 text-sm text-bone-4">{String(i + 1).padStart(2, '0')}</span>
                          <Avatar name={r.name} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-bone">{r.name}</p>
                            <p className="num text-2xs text-bone-3">{r.meta}</p>
                          </div>
                          <span className="num text-sm text-champagne-hi">{money(r.value || 0, { compact: true })}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              ))}
            </div>
          </div>
        )}

        {/* ============ USERS ============ */}
        {activeTab === 'users' && (
          <div className="mt-8 overflow-x-auto">
            <table className="ledger min-w-[720px]">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th className="text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const self = u._id === user?.id;
                  return (
                    <tr key={u._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-bone">{u.name}{self && <span className="ml-2 text-xs text-bone-3">(you)</span>}</p>
                            <p className="truncate text-xs text-bone-3">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <label className="sr-only" htmlFor={`role-${u._id}`}>Role for {u.name}</label>
                        <select id={`role-${u._id}`} value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)} className="field h-8 w-36 text-xs" disabled={self}>
                          <option value="bidder">Bidder</option>
                          <option value="auctioneer">Seller</option>
                          <option value="superadmin">Administrator</option>
                        </select>
                      </td>
                      <td>{statusChip(u.status || 'active')}</td>
                      <td className="num text-xs text-bone-3">{u.createdAt ? format(new Date(u.createdAt), 'd MMM yyyy') : '—'}</td>
                      <td className="text-right">
                        {!self && (
                          <div className="flex items-center justify-end gap-0.5">
                            <button
                              onClick={() => handleToggleStatus(u._id)}
                              className="btn btn-ghost btn-icon"
                              title={u.status === 'active' ? 'Deactivate' : 'Activate'}
                              aria-label={`${u.status === 'active' ? 'Deactivate' : 'Activate'} ${u.name}`}
                            >
                              {u.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4 text-up" />}
                            </button>
                            <button onClick={() => handleDeleteUser(u._id)} className="btn btn-ghost btn-icon hover:!text-down" title="Delete user" aria-label={`Delete ${u.name}`}>
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ============ SETTLEMENTS ============ */}
        {activeTab === 'settlements' && (
          <div className="mt-10 space-y-10">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
              {[
                ['Total sales', money(settlements.summary?.totalRevenue || 0)],
                ['Commission', money(settlements.summary?.totalCommission || 0)],
                ['Seller payouts', money(settlements.summary?.totalPayout || 0)],
                ['Pending', count(pending)],
              ].map(([label, value]) => (
                <div key={label} className="bg-ink-950 p-6">
                  <dt className="stat-label">{label}</dt>
                  <dd className="num mt-2 text-2xl leading-none text-bone">{value}</dd>
                </div>
              ))}
            </dl>

            <p className="text-sm text-bone-3">A settlement is created when an auction with bids closes.</p>

            {settlements.commissions.length === 0 ? (
              <EmptyState icon={Receipt} title="No settlements yet" body="They appear here as auctions with bids close." />
            ) : (
              <div className="overflow-x-auto">
                <table className="ledger min-w-[880px]">
                  <thead>
                    <tr>
                      <th>Auction</th>
                      <th>Seller</th>
                      <th>Winner</th>
                      <th className="text-right">Final bid</th>
                      <th className="text-right">Commission</th>
                      <th className="text-right">Payout</th>
                      <th>Status</th>
                      <th className="text-right"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlements.commissions.map((c) => (
                      <tr key={c._id}>
                        <td className="max-w-[14rem] truncate text-bone">{c.auctionItem?.title || 'Removed auction'}</td>
                        <td className="text-bone-2">{c.seller?.name || '—'}</td>
                        <td className="text-bone-2">{c.winner?.name || '—'}</td>
                        <td className="num text-right text-bone">{money(c.finalBidAmount || 0)}</td>
                        <td className="num text-right text-bone-2">{money(c.commissionAmount || 0)} <span className="text-xs text-bone-4">{c.commissionRate}%</span></td>
                        <td className="num text-right text-champagne-hi">{money(c.sellerPayout || 0)}</td>
                        <td>{statusChip(c.status)}</td>
                        <td className="whitespace-nowrap text-right">
                          {c.status === 'pending' && (
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => handleSettlement(c._id, 'paid')} className="btn btn-secondary btn-sm"><Check className="h-3.5 w-3.5" /> Mark paid</button>
                              <button onClick={() => handleSettlement(c._id, 'cancelled')} className="btn btn-ghost btn-sm">Cancel</button>
                            </div>
                          )}
                          {c.status === 'paid' && c.paidAt && <span className="num text-xs text-bone-3">{format(new Date(c.paidAt), 'd MMM yyyy')}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ============ ACTIVITY ============ */}
        {activeTab === 'activity' && activities && (
          <div className="mt-10 grid gap-14 lg:grid-cols-2">
            <section>
              <h2 className="display text-3xl">Recent auctions</h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {(activities.recentItems || []).map((item) => (
                  <li key={item._id} className="flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <Link to={`/items/${item._id}`} className="block truncate text-sm text-bone hover:text-champagne-hi">{item.title}</Link>
                      <p className="text-2xs text-bone-3">by {item.createdBy?.name || 'unknown'} · {item.status}</p>
                    </div>
                    <span className="num text-sm text-champagne-hi">{money(item.currentBid || 0, { compact: true })}</span>
                    <button onClick={() => handleForceDeleteItem(item._id)} className="btn btn-ghost btn-icon hover:!text-down" title="Remove auction" aria-label={`Remove ${item.title}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="display text-3xl">Recent bids</h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {(activities.recentBids || []).map((bid, i) => (
                  <li key={bid._id || i} className="flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-bone-2"><span className="text-bone">{bid.user?.name}</span> on {bid.item?.title}</p>
                      <p className="num text-2xs text-bone-4">{bid.createdAt ? format(new Date(bid.createdAt), 'd MMM yyyy, HH:mm') : ''}</p>
                    </div>
                    <span className="num text-sm text-champagne-hi">{money(bid.amount || 0, { compact: true })}</span>
                    <button onClick={() => handleForceDeleteBid(bid._id)} className="btn btn-ghost btn-icon hover:!text-down" title="Remove bid" aria-label="Remove bid">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
