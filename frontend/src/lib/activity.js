/**
 * The free backend sleeps when nobody uses it. A tab left open and visible
 * with nobody at it would keep it awake around the clock through background
 * refreshes, spending the free plan's monthly hours, so those refreshes pause
 * after a while with no input and pick up again the moment someone returns.
 */
const IDLE_AFTER_MS = 30 * 60 * 1000;

let lastActive = Date.now();
const returnListeners = new Set();

const isIdle = () => Date.now() - lastActive > IDLE_AFTER_MS;

if (typeof window !== 'undefined') {
  const mark = () => {
    const wasIdle = isIdle();
    lastActive = Date.now();
    if (wasIdle) returnListeners.forEach((listener) => listener());
  };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((name) =>
    window.addEventListener(name, mark, { passive: true })
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) mark();
  });
}

/** True while the tab is visible and someone has used it recently. */
export const shouldRefresh = () => !document.hidden && !isIdle();

/** Runs the listener when someone comes back after the refreshes paused. */
export function onReturn(listener) {
  returnListeners.add(listener);
  return () => returnListeners.delete(listener);
}
