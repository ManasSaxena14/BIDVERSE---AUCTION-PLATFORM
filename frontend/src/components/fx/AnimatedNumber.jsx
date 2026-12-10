import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { prefersReducedMotion } from '../../lib/env';

/**
 * Tweens between values when `value` changes (a new highest bid) and flashes
 * the figure green for a moment so the change reads without a toast.
 */
const AnimatedNumber = ({ value = 0, format = (n) => n.toLocaleString(), className = '' }) => {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const [rose, setRose] = useState(false);
  const previous = useRef(target);

  useEffect(() => {
    const from = previous.current;
    previous.current = target;
    if (from === target) return undefined;
    if (prefersReducedMotion()) {
      setDisplay(target);
      return undefined;
    }
    setRose(target > from);
    const timer = setTimeout(() => setRose(false), 1200);
    const controls = animate(from, target, {
      duration: 0.6,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => {
      clearTimeout(timer);
      controls.stop();
    };
  }, [target]);

  return (
    <span className={`tabular-nums transition-colors duration-700 ${rose ? '!text-up' : ''} ${className}`}>
      {format(display)}
    </span>
  );
};

export default AnimatedNumber;
