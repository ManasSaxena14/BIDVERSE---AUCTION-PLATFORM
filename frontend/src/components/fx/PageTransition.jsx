import { motion } from 'framer-motion';
import { EASE_OUT_EXPO } from '../../lib/env';

/**
 * Route-level enter/exit. Deliberately uses only opacity + translateY: both
 * resolve to "none" at rest, so `position: fixed` descendants (modals, toasts)
 * are never trapped in a transformed/filtered containing block.
 */
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT_EXPO } }}
    exit={{ opacity: 0, y: -12, transition: { duration: 0.25, ease: 'easeIn' } }}
  >
    {children}
  </motion.div>
);

export default PageTransition;
