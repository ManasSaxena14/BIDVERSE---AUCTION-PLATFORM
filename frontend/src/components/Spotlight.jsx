import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Gavel } from 'lucide-react';
import SafeImage from './SafeImage';
import { money, priceOf, bidCountOf } from '../lib/format';

const pad = (n) => String(n).padStart(2, '0');
const parts = (end, now) => {
  const diff = Math.max(0, new Date(end).getTime() - now);
  return {
    done: diff === 0,
    units: [
      [Math.floor(diff / 86400000), 'days'],
      [Math.floor((diff % 86400000) / 3600000), 'hours'],
      [Math.floor((diff % 3600000) / 60000), 'minutes'],
      [Math.floor((diff % 60000) / 1000), 'seconds'],
    ],
  };
};

/** Ticking, large-format countdown; digits use tabular figures so nothing jumps. */
const Countdown = ({ endDate }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const { done, units } = parts(endDate, now);
  if (done) return <p className="num text-3xl text-bone-3">Closed</p>;
  return (
    <div className="flex items-end gap-3 sm:gap-5" role="timer" aria-label="Time remaining">
      {units.map(([v, label], i) => (
        <div key={label} className="flex items-end gap-3 sm:gap-5">
          <div>
            <p className="num text-[44px] leading-none text-bone sm:text-[72px]">{label === 'days' ? v : pad(v)}</p>
            <p className="mt-2 text-xs text-bone-3">{label}</p>
          </div>
          {i < units.length - 1 && <span className="num pb-7 text-3xl text-bone-4 sm:text-5xl" aria-hidden="true">:</span>}
        </div>
      ))}
    </div>
  );
};

/**
 * "Next to close": the most valuable lot that ends soonest gets the page's one
 * cinematic moment. Scrolling opens the photograph from a framed plate to the
 * full width of the screen while it settles from a slight zoom.
 */
const Spotlight = ({ items = [], signedIn }) => {
  const lot = useMemo(() => {
    const live = items.filter((i) => i.image);
    if (live.length < 3) return null;
    const prices = live.map(priceOf).sort((a, b) => a - b);
    const median = prices[Math.floor(prices.length / 2)];
    return [...live].filter((i) => priceOf(i) >= median).sort((a, b) => new Date(a.endDate) - new Date(b.endDate))[0] || null;
  }, [items]);

  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const inset = useTransform(scrollYProgress, [0, 1], [7, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const clipPath = useTransform([inset, radius], ([i, r]) => `inset(${i}% ${i}% round ${r}px)`);
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);

  if (!lot) return null;
  const href = `/items/${lot._id}`;
  const bids = bidCountOf(lot);

  return (
    <section ref={ref} className="relative py-10 lg:py-16" aria-labelledby="spotlight-title">
      <motion.div style={reduce ? undefined : { clipPath }} className="relative min-h-[640px] overflow-hidden sm:min-h-[720px] lg:h-[88vh] lg:max-h-[900px]">
        <motion.div style={reduce ? undefined : { scale }} className="absolute inset-0">
          <SafeImage src={lot.image} alt="" sharp sharpWidth={2400} sizes="100vw" loading="lazy" className="h-full w-full object-cover" />
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/60 to-ink-950/10" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-ink-950/40" />

        <div className="wrap relative flex h-full min-h-[inherit] flex-col justify-end py-12 sm:py-16 lg:justify-center">
          <div className="max-w-2xl">
            <h2 id="spotlight-title" className="display text-[44px] leading-[1.02] sm:text-7xl [text-wrap:balance]">{lot.title}</h2>
            <p className="mt-5 flex items-center gap-2.5 text-[15px] text-bone-2">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-live" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
              </span>
              The next {lot.category.toLowerCase()} lot to close. Bidding ends when the clock does.
            </p>

            <div className="mt-10">
              <Countdown endDate={lot.endDate} />
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-white/10 pt-8">
              <div>
                <p className="text-xs text-bone-3">Current bid</p>
                <p className="price mt-1 text-3xl">{money(priceOf(lot))}</p>
              </div>
              <div>
                <p className="text-xs text-bone-3">Bids so far</p>
                <p className="num mt-1 flex items-center gap-2 text-3xl text-bone"><Gavel className="h-5 w-5 text-bone-3" />{bids}</p>
              </div>
              <Link
                to={signedIn ? href : '/login'}
                state={signedIn ? undefined : { from: { pathname: href } }}
                className="btn btn-primary btn-lg group ml-auto gap-2 sm:ml-0"
              >
                {signedIn ? 'Place a bid' : 'Sign in to bid'}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Spotlight;
