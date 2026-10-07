/**
 * Tiny gate that lets hero animations wait for the preloader to finish so the
 * entrance choreography is never played behind the curtain.
 */
let done = false;
const listeners = new Set();

export const markIntroDone = () => {
  if (done) return;
  done = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
};

export const isIntroDone = () => done;

export const whenIntroDone = (fn) => {
  if (done) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
};
