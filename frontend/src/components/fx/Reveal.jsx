import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.23, 1, 0.32, 1];

/** Fades and lifts its children into place the first time they scroll into view. */
export const Reveal = ({ children, delay = 0, y = 28, className = '', as = 'div', once = true, amount = 0.15, ...rest }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      {...rest}
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, amount }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
};

/** A container whose direct <StaggerItem> children cascade in one after another. */
export const Stagger = ({ children, className = '', gap = 0.07, as = 'div', amount = 0, ...rest }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      {...rest}
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Tag>
  );
};

export const StaggerItem = ({ children, className = '', as = 'div', y = 32, ...rest }) => {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      {...rest}
      className={className}
      variants={{
        hidden: { opacity: 0, y, scale: 0.97 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
      }}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
