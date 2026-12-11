import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { itemService } from '../services';
import SafeImage from './SafeImage';
import AuctionTimer from './AuctionTimer';
import { money, priceOf } from '../lib/format';

/**
 * Split layout for sign in / sign up. The left half shows a real lot that is
 * live right now — the thing the visitor is signing up to bid on — instead
 * of decoration. The form side stays quiet and narrow.
 */
const AuthShell = ({ id, title, subtitle, footer, children }) => {
  const [lot, setLot] = useState(null);

  useEffect(() => {
    let cancelled = false;
    itemService
      .getItems({ status: 'active', limit: 12 })
      .then((res) => {
        if (cancelled) return;
        const live = (res.items || []).filter((i) => i.image && new Date(i.endDate) > new Date());
        live.sort((a, b) => priceOf(b) - priceOf(a));
        setLot(live[0] || null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]" id={id}>
      <aside className="relative hidden overflow-hidden border-r border-line bg-ink-900 lg:block">
        {lot ? (
          <Link to={`/items/${lot._id}`} className="group absolute inset-0 block" aria-label={`View ${lot.title}`}>
            <div className="media absolute inset-0">
              <SafeImage src={lot.image} alt="" sharp sharpWidth={2400} sizes="(min-width: 1024px) 50vw, 100vw" className="zoom animate-kenburns" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-ink-950/50" />
            <div className="absolute inset-x-0 bottom-0 p-12">
              <p className="kicker flex items-center gap-2 !text-live"><span className="dot-live" /> Live now</p>
              <p className="display mt-3 max-w-md text-4xl">{lot.title}</p>
              <div className="mt-6 flex items-end gap-10">
                <div>
                  <p className="stat-label">Current bid</p>
                  <p className="price mt-1 text-2xl">{money(priceOf(lot))}</p>
                </div>
                <div>
                  <p className="stat-label">Closes in</p>
                  <AuctionTimer endDate={lot.endDate} className="mt-1 block !text-lg" />
                </div>
              </div>
            </div>
          </Link>
        ) : (
          <div className="absolute inset-0 flex items-end p-12">
            <p className="display max-w-md text-5xl">Rare things, fairly won.</p>
          </div>
        )}
      </aside>

      <div className="flex items-center justify-center px-5 pb-16 pt-28 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="w-full max-w-[380px]"
        >
          <h1 className="display text-[40px]">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-bone-2">{subtitle}</p>}
          <div className="mt-9">{children}</div>
          {footer && <p className="mt-8 border-t border-line pt-6 text-sm text-bone-3">{footer}</p>}
        </motion.div>
      </div>
    </div>
  );
};

export default AuthShell;
