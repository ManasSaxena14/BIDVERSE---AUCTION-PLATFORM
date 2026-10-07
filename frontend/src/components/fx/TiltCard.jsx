import { useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env';

/**
 * 3D perspective tilt with a cursor-following spotlight. All motion is driven
 * by CSS variables written in a single rAF so React never re-renders on move.
 */
const TiltCard = ({ children, max = 7, className = '', spotlight = true, ...rest }) => {
  const ref = useRef(null);
  const frame = useRef(0);
  const enabled = useRef(null);

  const canTilt = () => {
    if (enabled.current === null) enabled.current = hasFinePointer() && !prefersReducedMotion();
    return enabled.current;
  };

  const onMove = (e) => {
    if (!canTilt() || e.pointerType !== 'mouse') return;
    const el = ref.current;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width;
      const py = (clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(px - 0.5) * 2 * max}deg`);
      el.style.setProperty('--rx', `${(0.5 - py) * 2 * max}deg`);
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
    });
  };

  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`tilt-card ${spotlight ? 'tilt-spotlight' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default TiltCard;
