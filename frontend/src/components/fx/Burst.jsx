import { useMemo } from 'react';
import { motion } from 'framer-motion';

const COLORS = ['#FACC15', '#FDE68A', '#22C55E', '#8B5CF6', '#FFFFFF'];

/** One-shot radial confetti burst, centred on its (relative) parent. */
const Burst = ({ count = 28, spread = 150 }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const distance = spread * (0.5 + Math.random() * 0.7);
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance + 40,
          size: 4 + Math.random() * 5,
          rotate: Math.random() * 540 - 270,
          color: COLORS[i % COLORS.length],
          delay: Math.random() * 0.08,
        };
      }),
    [count, spread],
  );

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible" aria-hidden="true">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-[2px]"
          style={{ width: p.size, height: p.size * 1.6, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 1, rotate: p.rotate }}
          transition={{ duration: 1.2, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </div>
  );
};

export default Burst;
