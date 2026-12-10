import { Stagger, StaggerItem } from '../components/fx/Reveal';
import CountIn from '../components/fx/CountIn';
import { useState, useEffect, useMemo } from 'react';
import { Trophy, RefreshCw } from 'lucide-react';
import { bidService } from '../services';
import GamificationBadge, { calculateLevel, calculateBadges } from '../components/GamificationBadge';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import { money, count } from '../lib/format';

const Leaderboard = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Public endpoint: ranking is computed server-side, so it works for guests
  // and never ships every bid (or any email) to the browser.
  const load = () => {
    setLoading(true);
    setError(false);
    return bidService
      .getLeaderboard({ limit: 50 })
      .then((res) => setRows(res.leaderboard || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const leaderboard = useMemo(
    () =>
      rows.map((row) => ({
        ...row,
        level: calculateLevel(row.totalBids),
        badges: calculateBadges({ totalBids: row.totalBids, totalWins: row.totalWins, highestBid: row.highestBid, rank: row.rank }),
      })),
    [rows],
  );
  const top = leaderboard.slice(0, 3);

  return (
    <div className="page" id="leaderboard-page">
      <div className="wrap">
        <PageHeader
          title="Leaderboard"
          description="Bidders ranked by the total value of their bids. Rankings update as bids are placed."
        />

        {loading ? (
          <div className="mt-14 space-y-3">
            <div className="grid gap-px sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-40 rounded-none" />)}</div>
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-14 w-full" />)}
          </div>
        ) : error ? (
          <EmptyState className="mt-8" tone="error" icon={RefreshCw} title="Rankings didn't load" body="The auction server didn't respond." action={<button onClick={load} className="btn btn-secondary">Try again</button>} />
        ) : leaderboard.length === 0 ? (
          <EmptyState className="mt-8" icon={Trophy} title="No rankings yet" body="The board fills in as soon as the first bid is placed." />
        ) : (
          <>
            {/* Top three */}
            <Stagger as="ol" gap={0.12} className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {top.map((b, i) => (
                <StaggerItem as="li" key={b.id} className={`group relative overflow-hidden p-6 sm:p-8 ${i === 0 ? 'bg-ink-900' : 'bg-ink-950'}`}>
                  {i === 0 && <div className="aurora" aria-hidden="true"><span className="-right-16 -top-16 h-56 w-56 bg-champagne/25" /></div>}
                  <div className="flex items-center justify-between">
                    <span className={`num text-sm ${i === 0 ? 'text-champagne' : 'text-bone-3'}`}>{String(i + 1).padStart(2, '0')}</span>
                    {i === 0 && <Trophy className="h-5 w-5 animate-float text-champagne" strokeWidth={1.6} />}
                  </div>
                  <div className="mt-8 flex items-center gap-3">
                    <Avatar name={b.name} size="lg" tone={i === 0 ? 'gold' : 'neutral'} />
                    <div className="min-w-0">
                      <p className="truncate text-base font-medium text-bone">{b.name}</p>
                      <p className="text-xs text-bone-3">{b.level.name} · <span className="num">{count(b.totalBids)}</span> bids</p>
                    </div>
                  </div>
                  <p className={`num relative mt-6 text-[34px] leading-none ${i === 0 ? 'text-gold' : 'text-bone'}`}><CountIn value={b.totalAmount} format={(n) => money(n, { compact: true })} /></p>
                  <p className="relative mt-1.5 text-xs text-bone-3">total bid value</p>
                </StaggerItem>
              ))}
            </Stagger>

            {/* Full table */}
            <div className="mt-12 overflow-x-auto">
              <table className="ledger min-w-[560px]">
                <thead>
                  <tr>
                    <th className="w-14">Rank</th>
                    <th>Bidder</th>
                    <th className="hidden md:table-cell">Level</th>
                    <th className="text-right">Lots</th>
                    <th className="hidden text-right sm:table-cell">Bids</th>
                    <th className="text-right">Bid value</th>
                  </tr>
                </thead>
                <Stagger as="tbody" gap={0.03} amount={0}>
                  {leaderboard.map((b, i) => (
                    <StaggerItem as="tr" y={12} key={b.id}>
                      <td className={`num ${i < 3 ? 'text-champagne' : 'text-bone-4'}`}>{String(i + 1).padStart(2, '0')}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={b.name} size="sm" />
                          <span className="truncate text-bone">{b.name}</span>
                          <span className="hidden gap-1 lg:flex">
                            {b.badges.slice(0, 3).map((id) => <GamificationBadge key={id} badgeId={id} variant="icon" />)}
                          </span>
                        </div>
                      </td>
                      <td className="hidden text-bone-2 md:table-cell">{b.level.name}</td>
                      <td className="num text-right text-bone-2">{count(b.itemCount)}</td>
                      <td className="num hidden text-right text-bone-2 sm:table-cell">{count(b.totalBids)}</td>
                      <td className={`num text-right ${i < 3 ? 'text-champagne-hi' : 'text-bone'}`}>{money(b.totalAmount)}</td>
                    </StaggerItem>
                  ))}
                </Stagger>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
