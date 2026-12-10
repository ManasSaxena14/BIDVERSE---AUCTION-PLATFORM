import { prefersReducedMotion } from './env';

/** Native scrolling helpers (the smooth-scroll library was removed with the redesign). */
export const scrollToTop = (immediate = true) => {
  window.scrollTo({ top: 0, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
};

export const scrollToTarget = (target, offset = -88) => {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};
