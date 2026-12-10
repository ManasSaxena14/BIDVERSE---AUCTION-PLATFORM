import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.23, 1, 0.32, 1];

/**
 * Page title block. The serif headline rises out of a mask, then the
 * description and actions follow, so every page opens with one motion.
 */
const PageHeader = ({ kicker, title, description, actions, size = 'lg', className = '' }) => {
  const reduce = useReducedMotion();
  const fade = (delay) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, ease: EASE, delay } };
  return (
    <header className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="min-w-0 max-w-3xl">
        {kicker && <motion.p {...fade(0)} className="kicker mb-3">{kicker}</motion.p>}
        <h1 className={`display ${size === 'lg' ? 'text-[48px] sm:text-[68px]' : 'text-4xl sm:text-[48px]'}`}>
          <span className="line-mask"><span>{title}</span></span>
        </h1>
        <motion.span
          aria-hidden="true"
          className="mt-4 block h-px w-24 origin-left bg-gradient-to-r from-champagne to-transparent"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, ease: EASE, delay: 0.35 }}
        />
        {description && <motion.p {...fade(0.2)} className="mt-4 max-w-xl text-[15px] leading-relaxed text-bone-2">{description}</motion.p>}
      </div>
      {actions && <motion.div {...fade(0.3)} className="flex shrink-0 flex-wrap items-center gap-3">{actions}</motion.div>}
    </header>
  );
};

export default PageHeader;
