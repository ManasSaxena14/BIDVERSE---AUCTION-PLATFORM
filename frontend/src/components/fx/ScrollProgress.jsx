import { motion, useScroll, useSpring } from 'framer-motion';

/** Hairline gold progress bar pinned to the top of the viewport. */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] origin-left z-[70] bg-gradient-to-r from-gold-dim via-gold to-[#FDE68A] shadow-glow-gold-sm pointer-events-none"
    />
  );
};

export default ScrollProgress;
