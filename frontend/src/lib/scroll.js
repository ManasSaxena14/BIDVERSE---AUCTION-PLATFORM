import { prefersReducedMotion } from './env';

/**
 * Single shared handle to the Lenis instance so any component can scroll
 * programmatically without caring whether smooth scrolling is active.
 */
let lenis = null;

export const setLenis = (instance) => {
  lenis = instance;
};

export const scrollToTop = (immediate = true) => {
  const instant = immediate !== false;
  if (lenis) lenis.scrollTo(0, { immediate: instant, force: true, duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth' });
};

export const scrollToTarget = (target, offset = -80) => {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.2 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
};

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
