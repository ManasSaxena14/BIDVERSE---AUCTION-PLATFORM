import { motion } from 'framer-motion';
import { EASE_OUT_EXPO } from '../../lib/env';

/** Scroll-triggered fade/slide-in. `as` lets you reveal any element type. */
const Reveal = ({
  children,
  delay = 0,
  y = 32,
  x = 0,
  scale = 1,
  duration = 0.8,
  once = true,
  margin = '-80px',
  as = 'div',
  className = '',
  ...rest
}) => {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once, margin }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
};

export default Reveal;
