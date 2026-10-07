import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogoMark } from '../Logo';
import { markIntroDone } from '../../lib/intro';
import { prefersReducedMotion, EASE_OUT_EXPO } from '../../lib/env';
import { startScroll, stopScroll } from '../../lib/scroll';

const SEEN_KEY = 'bidverse:intro-seen';

const alreadySeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

/**
 * Cinematic first-visit intro: counter + gold progress line, then a split
 * curtain reveals the site. Shown once per browser session and skipped for
 * reduced-motion users, who get the page immediately.
 */
const Preloader = () => {
  const skip = alreadySeen() || prefersReducedMotion();
  const [visible, setVisible] = useState(!skip);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (skip) {
      markIntroDone();
      return undefined;
    }

    stopScroll();
    const start = performance.now();
    const duration = 1700;
    let raf;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      // ease-out so the counter decelerates into 100
      setProgress(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setVisible(false), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [skip]);

  const handleExitComplete = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* storage unavailable — intro simply replays next visit */
    }
    startScroll();
    markIntroDone();
  };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {visible && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[10000] flex items-center justify-center"
          exit={{ transition: { duration: 0.9 } }}
          aria-hidden="true"
        >
          {/* Split curtain */}
          {['top', 'bottom'].map((side) => (
            <motion.div
              key={side}
              className={`absolute left-0 right-0 h-1/2 bg-black ${side === 'top' ? 'top-0' : 'bottom-0'}`}
              exit={{ y: side === 'top' ? '-100%' : '100%', transition: { duration: 0.9, ease: EASE_OUT_EXPO } }}
            />
          ))}

          <motion.div
            className="relative z-10 flex flex-col items-center"
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.35 } }}
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
              className="drop-shadow-[0_0_40px_rgba(250,204,21,0.35)]"
            >
              <LogoMark size={96} loop />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7, ease: EASE_OUT_EXPO }}
              className="mt-8 font-display text-4xl font-black tracking-tight gradient-text-gold"
            >
              BidVerse
            </motion.p>

            <div className="mt-10 w-56 h-px bg-white/10 relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold-dim to-gold shadow-glow-gold-sm"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-4 font-display text-xs tracking-[0.4em] text-text-muted tabular-nums">
              {String(progress).padStart(3, '0')}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
