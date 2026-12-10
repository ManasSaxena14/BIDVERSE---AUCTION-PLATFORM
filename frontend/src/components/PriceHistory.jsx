import { useMemo, useId } from 'react';
import { money } from '../lib/format';

/**
 * Price path of a lot, drawn from its real bids: the leading price after each
 * bid, starting at the opening price. Pure SVG, no chart library, so it stays
 * crisp and cheap on the lot page.
 */
const PriceHistory = ({ item, bids = [], height = 140 }) => {
  const gid = useId().replace(/:/g, '');
  const points = useMemo(() => {
    const open = item?.startingPrice || 0;
    const ordered = [...bids]
      .filter((b) => b.amount && (b.updatedAt || b.createdAt))
      .sort((a, b) => new Date(a.updatedAt || a.createdAt) - new Date(b.updatedAt || b.createdAt));
    let lead = open;
    const series = [{ v: open }];
    ordered.forEach((b) => {
      lead = Math.max(lead, b.amount);
      series.push({ v: lead });
    });
    return series;
  }, [item, bids]);

  if (points.length < 2) {
    return (
      <div className="flex items-center justify-center rounded-md border border-dashed border-line-strong text-sm text-bone-3" style={{ height }}>
        The price line starts with the first bid.
      </div>
    );
  }

  const W = 600;
  const H = 100;
  const min = points[0].v;
  const max = Math.max(...points.map((p) => p.v));
  const span = max - min || 1;
  const xy = points.map((p, i) => [
    (i / (points.length - 1)) * W,
    H - 8 - ((p.v - min) / span) * (H - 20),
  ]);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `M0,${H} L${line.split(' ').join(' L')} L${W},${H} Z`;
  const [lx, ly] = xy[xy.length - 1];

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block w-full" style={{ height }} role="img" aria-label={`Price rose from ${money(min)} to ${money(max)} over ${points.length - 1} bids`}>
        <defs>
          <linearGradient id={`${gid}-fill`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#57C08C" stopOpacity="0.22" />
            <stop offset="1" stopColor="#57C08C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(237,232,223,0.06)" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill={`url(#${gid}-fill)`} />
        <polyline points={line} fill="none" stroke="#57C08C" strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx={lx} cy={ly} r="3.5" fill="#57C08C" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-2 flex justify-between text-2xs text-bone-3">
        <span className="num">Open {money(min)}</span>
        <span className="num">Now {money(max)}</span>
      </figcaption>
    </figure>
  );
};

export default PriceHistory;
