import { motion, useScroll, useSpring } from 'framer-motion';

/** Hairline of champagne along the top edge that fills as the page scrolls. */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-gradient-to-r from-champagne-lo via-champagne-hi to-live"
    />
  );
};

export default ScrollProgress;
