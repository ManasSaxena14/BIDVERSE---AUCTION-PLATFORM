import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const MS = { day: 86400000, hour: 3600000, minute: 60000, second: 1000 };

const getTimeLeft = (endDate) => {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return { expired: true, urgent: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    expired: false,
    urgent: diff < MS.hour,
    days: Math.floor(diff / MS.day),
    hours: Math.floor((diff % MS.day) / MS.hour),
    minutes: Math.floor((diff % MS.hour) / MS.minute),
    seconds: Math.floor((diff % MS.minute) / MS.second),
  };
};

const pad = (n) => String(n).padStart(2, '0');

const sizeClasses = {
  sm: 'text-xs gap-1',
  md: 'text-sm gap-2',
  lg: 'text-lg gap-3',
};

const digitClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
};

/**
 * Defined at module scope (not inside AuctionTimer) so React preserves each
 * unit between ticks — that's what lets the digit roll animate instead of the
 * whole box remounting every second.
 */
const TimeUnit = ({ value, label, size, colorClass, bgClass, glowClass }) => (
  <div className="flex flex-col items-center">
    <div
      className={`${digitClasses[size]} ${bgClass} ${colorClass} ${glowClass} rounded-lg flex items-center justify-center font-display font-bold border overflow-hidden relative tabular-nums`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '-90%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '90%', opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {pad(value)}
        </motion.span>
      </AnimatePresence>
    </div>
    {size !== 'sm' && (
      <span className="text-text-muted text-[10px] mt-1 uppercase tracking-wider">{label}</span>
    )}
  </div>
);

const AuctionTimer = ({ endDate, size = 'md', onExpire }) => {
  const [time, setTime] = useState(() => getTimeLeft(endDate));
  // Keep the latest callback in a ref so a new function identity from the
  // parent never tears down and restarts the interval.
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    let fired = false;
    const tick = () => {
      const next = getTimeLeft(endDate);
      setTime(next);
      if (next.expired && !fired) {
        fired = true;
        onExpireRef.current?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate]);

  if (time.expired) {
    return (
      <div className="flex items-center gap-2">
        <span className="badge-danger">ENDED</span>
      </div>
    );
  }

  const colorClass = time.urgent ? 'text-red-400 border-red-500/30' : 'text-gold border-gold/20';
  const bgClass = time.urgent ? 'bg-red-500/10' : 'bg-gold-100';
  const glowClass = time.urgent ? 'shadow-glow-danger' : '';
  const unitProps = { size, colorClass, bgClass, glowClass };
  const separator = <span className={`${colorClass} font-bold self-start mt-2 ${time.urgent ? 'animate-pulse' : ''}`}>:</span>;

  return (
    <div className={`flex items-center ${sizeClasses[size]}`} role="timer" aria-label="Time remaining">
      {time.days > 0 && (
        <>
          <TimeUnit value={time.days} label="days" {...unitProps} />
          {separator}
        </>
      )}
      <TimeUnit value={time.hours} label="hrs" {...unitProps} />
      {separator}
      <TimeUnit value={time.minutes} label="min" {...unitProps} />
      {separator}
      <TimeUnit value={time.seconds} label="sec" {...unitProps} />
    </div>
  );
};

export default AuctionTimer;
