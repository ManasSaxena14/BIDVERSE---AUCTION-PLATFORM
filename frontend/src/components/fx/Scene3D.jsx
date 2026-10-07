import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';

// three.js (~700KB) is split into its own chunk and loaded after first paint.
const HeroScene = lazy(() => import('./HeroScene'));

/** Lazy 3D scene with a soft fade-in once the chunk + WebGL context are ready. */
const Scene3D = ({ variant = 'gavel', className = '' }) => (
  <Suspense fallback={null}>
    <motion.div
      className={`w-full h-full ${className}`}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <HeroScene variant={variant} />
    </motion.div>
  </Suspense>
);

export default Scene3D;
