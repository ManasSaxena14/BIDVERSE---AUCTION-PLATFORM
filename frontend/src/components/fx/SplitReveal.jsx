import { motion } from 'framer-motion';
import useIntroDone from '../../hooks/useIntroDone';
import { EASE_OUT_EXPO } from '../../lib/env';

/**
 * Masked word-by-word headline reveal. Words (not characters) keep native
 * line-wrapping and kerning intact. Screen readers get the full string via
 * aria-label while the animated spans are hidden from them.
 *
 * `trigger="mount"` waits for the preloader; `trigger="view"` waits for scroll.
 */
const SplitReveal = ({
  text,
  as = 'span',
  className = '',
  wordClassName = '',
  delay = 0,
  stagger = 0.07,
  trigger = 'view',
}) => {
  const introDone = useIntroDone();
  const Tag = motion[as] || motion.span;
  const words = String(text).split(' ');

  const animateProps =
    trigger === 'mount'
      ? { animate: introDone ? 'show' : 'hidden' }
      : { whileInView: 'show', viewport: { once: true, margin: '-60px' } };

  return (
    <Tag
      aria-label={text}
      className={`inline-block ${className}`}
      initial="hidden"
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      {...animateProps}
    >
      {words.map((word, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
          <motion.span
            className={`inline-block will-change-transform ${wordClassName}`}
            variants={{
              hidden: { y: '115%', rotate: 4 },
              show: { y: '0%', rotate: 0, transition: { duration: 1, ease: EASE_OUT_EXPO } },
            }}
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

export default SplitReveal;
