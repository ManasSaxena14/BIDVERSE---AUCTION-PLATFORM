import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { prefersReducedMotion } from '../../lib/env';

/**
 * Tweens between values whenever `value` changes (e.g. a new highest bid) and
 * flashes briefly in the direction of the change. Unlike CountUp, it runs on
 * updates, not on first scroll-into-view.
 */
const AnimatedNumber = ({ value = 0, prefix = '', suffix = '', duration = 0.9, className = '' }) => {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const [flash, setFlash] = useState(false);
  const previous = useRef(target);

  useEffect(() => {
    const from = previous.current;
    previous.current = target;
    if (from === target) return undefined;
    if (prefersReducedMotion()) {
      setDisplay(target);
      return undefined;
    }

    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 900);
    const controls = animate(from, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => {
      clearTimeout(timer);
      controls.stop();
    };
  }, [target, duration]);

  return (
    <span className={`tabular-nums transition-[filter] duration-500 ${flash ? 'brightness-150' : ''} ${className}`}>
      {prefix}{display.toLocaleString()}{suffix}
    </span>
  );
};

export default AnimatedNumber;
