import { useState, useEffect, useRef } from 'react';

const MS = { day: 86400000, hour: 3600000, minute: 60000, second: 1000 };

const getTimeLeft = (endDate) => {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return { expired: true, urgent: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    expired: false,
    urgent: diff < MS.hour,
    soon: diff < 3 * MS.hour,
    days: Math.floor(diff / MS.day),
    hours: Math.floor((diff % MS.day) / MS.hour),
    minutes: Math.floor((diff % MS.hour) / MS.minute),
    seconds: Math.floor((diff % MS.minute) / MS.second),
  };
};

const pad = (n) => String(n).padStart(2, '0');

/**
 * Countdown in monospaced figures.
 *  - size "sm" / "md": one line, e.g. 2d 14:08:12
 *  - size "lg": unit blocks with labels, for the bid panel
 * Colour carries urgency: bone → amber under 3h → red under 1h.
 */
const AuctionTimer = ({ endDate, size = 'md', onExpire, className = '' }) => {
  const [time, setTime] = useState(() => getTimeLeft(endDate));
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

  const tone = time.urgent ? 'text-down' : time.soon ? 'text-live' : 'text-bone';

  if (time.expired) {
    return <span className={`num text-bone-3 ${size === 'lg' ? 'text-2xl' : 'text-sm'} ${className}`}>Closed</span>;
  }

  if (size === 'lg') {
    const units = [
      ...(time.days > 0 ? [{ v: time.days, l: 'days' }] : []),
      { v: time.hours, l: 'hrs' },
      { v: time.minutes, l: 'min' },
      { v: time.seconds, l: 'sec' },
    ];
    return (
      <div className={`flex items-start gap-4 ${className}`} role="timer" aria-label="Time remaining">
        {units.map((u) => (
          <div key={u.l} className="min-w-[2.75rem]">
            <span className={`num block text-[28px] leading-none ${tone}`}>{pad(u.v)}</span>
            <span className="mt-1.5 block text-2xs text-bone-3">{u.l}</span>
          </div>
        ))}
      </div>
    );
  }

  const text = `${time.days > 0 ? `${time.days}d ` : ''}${pad(time.hours)}:${pad(time.minutes)}:${pad(time.seconds)}`;
  return (
    <span className={`num ${size === 'sm' ? 'text-[13px]' : 'text-sm'} ${tone} ${className}`} role="timer" aria-label="Time remaining">
      {text}
    </span>
  );
};

export default AuctionTimer;
