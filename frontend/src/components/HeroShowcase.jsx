import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Gavel } from 'lucide-react';
import AuctionTimer from './AuctionTimer';
import useSharpLots from '../hooks/useSharpLots';
import { sharpSrc, srcSetFor } from '../lib/image';
import { money, priceOf, bidCountOf } from '../lib/format';

const SLIDE_MS = 6500;
const EASE = [0.23, 1, 0.32, 1];

/**
 * The hero's right half: the sharpest live lots, one at a time. Each photo
 * eases out of a slow zoom, the price card slides with it, and the bars
 * below show how long until the next lot. Hover pauses; the bars are buttons.
 */
const HeroShowcase = ({ items, loading }) => {
  const lots = useSharpLots(items, { count: 4 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = lots?.length || 0;

  useEffect(() => setIndex(0), [count]);
  useEffect(() => {
    if (count < 2 || paused || reduce) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, count, paused, reduce]);

  // Lots are in but their photos are still being measured: keep the skeleton.
  if (loading || lots === null || (!count && items.length > 0)) {
    return <div className="skeleton aspect-[5/4] w-full rounded-2xl" />;
  }
  if (!count) {
    return (
      <div className="flex aspect-[5/4] items-center justify-center rounded-2xl border border-dashed border-line-strong">
        <p className="text-sm text-bone-3">No lots are live right now.</p>
      </div>
    );
  }

  const { item, src } = lots[index];

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* soft champagne halo behind the frame */}
      <div aria-hidden="true" className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(closest-side,rgba(201,168,106,0.28),transparent)] blur-2xl" />

      <Link
        to={`/items/${item._id}`}
        className="group relative block aspect-[5/4] overflow-hidden rounded-2xl ring-1 ring-white/10"
        aria-label={`${item.title}, current bid ${money(priceOf(item))}`}
      >
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={item._id}
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <img
              src={lots[index].resizable ? sharpSrc(src, 1280) : src}
              srcSet={lots[index].resizable ? srcSetFor(src, 2400) : undefined}
              sizes="(min-width: 1024px) 46vw, 92vw"
              alt={item.title}
              className="h-full w-full animate-kenburns object-cover"
              fetchpriority={index === 0 ? 'high' : 'auto'}
              decoding="async"
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-ink-950/30" />

        <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-ink-950/70 px-3 py-1.5 text-xs font-medium text-live backdrop-blur-md sm:left-5 sm:top-5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-live" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
          </span>
          Live now
        </span>

        <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink-950/60 text-bone opacity-0 backdrop-blur-md transition-all duration-300 group-hover:rotate-45 group-hover:opacity-100 sm:right-5 sm:top-5">
          <ArrowUpRight className="h-4 w-4" />
        </span>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item._id}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
            className="absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-ink-950/75 p-4 backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-sm text-bone-2">{item.title}</p>
                <p className="price mt-1 text-[26px] leading-none sm:text-[32px]">{money(priceOf(item))}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="stat-label">Closes in</p>
                <AuctionTimer endDate={item.endDate} className="mt-1 block" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-bone-3">
              <span className="num flex items-center gap-1.5"><Gavel className="h-3.5 w-3.5" /> {bidCountOf(item)} bids · {item.category}</span>
              <span className="font-semibold text-champagne-hi transition-transform duration-300 group-hover:translate-x-1">View lot →</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </Link>

      {count > 1 && (
        <div className="mt-4 flex gap-2" role="group" aria-label="Featured lots">
          {lots.map((l, i) => (
            <button
              key={l.item._id}
              onClick={() => setIndex(i)}
              aria-label={`Show ${l.item.title}`}
              aria-current={i === index}
              className="group/bar relative h-8 flex-1"
            >
              <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/10 transition-colors group-hover/bar:bg-white/20">
                {i < index && <span className="absolute inset-0 bg-champagne/70" />}
                {i === index && (
                  <span
                    key={`${index}-${paused}`}
                    className={`absolute inset-0 origin-left bg-champagne ${paused || reduce ? '' : 'animate-progress'}`}
                    style={{ '--progress-duration': `${SLIDE_MS}ms` }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroShowcase;
