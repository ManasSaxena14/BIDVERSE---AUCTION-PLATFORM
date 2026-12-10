import { motion, useReducedMotion } from 'framer-motion';

/**
 * Route enter/exit: a short fade with a 6px rise. Opacity + transform only,
 * both resolving to "none" at rest so fixed descendants are never trapped.
 */
const PageTransition = ({ children }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.14, ease: 'linear' } }}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
