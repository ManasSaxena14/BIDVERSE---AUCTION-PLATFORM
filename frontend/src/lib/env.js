/** Runtime capability checks shared by the motion layer. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Strong ease-out for entering / interactive motion. */
export const EASE_OUT = [0.23, 1, 0.32, 1];
