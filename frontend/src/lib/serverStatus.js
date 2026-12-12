/**
 * Whether the backend is awake, as seen by this tab.
 *
 * The free Render backend sleeps when nobody uses the site and takes up to a
 * minute to start. The API client reports every request here. If a request
 * is still waiting after a moment and the backend has not answered yet in
 * this visit, the "starting" notice shows; the first answer then swaps it
 * for a short "ready" notice. Once the backend has answered, nothing shows.
 */
// A cold start takes 20 s or more; a slow but awake server answers well
// within this, so the notice never flashes for an ordinary slow request.
const SHOW_AFTER_MS = 5000;
const READY_FOR_MS = 4000;
// Render puts the backend to sleep after 15 minutes without requests, so a
// reply older than this no longer proves it is awake.
const TRUST_REPLY_FOR_MS = 10 * 60 * 1000;

let lastReplyAt = 0;
let notice = null; // null | 'starting' | 'ready'
let pending = 0;
let showTimer = null;
let hideTimer = null;
const listeners = new Set();

const set = (next) => {
  if (next === notice) return;
  notice = next;
  listeners.forEach((fn) => fn());
};

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const getNotice = () => notice;
export const dismissNotice = () => {
  clearTimeout(hideTimer);
  set(null);
};

/** True when the backend has replied recently enough to still be running. */
export const isAwake = () => Date.now() - lastReplyAt < TRUST_REPLY_FOR_MS;

/** A request to the API has started. */
export const requestStarted = () => {
  pending += 1;
  if (isAwake() || showTimer) return;
  showTimer = setTimeout(() => {
    showTimer = null;
    if (!isAwake() && pending > 0) set('starting');
  }, SHOW_AFTER_MS);
};

/**
 * A request finished: `answered` is true when the backend itself replied,
 * false when it could not be reached, null when the request was cancelled.
 */
export const requestSettled = (answered) => {
  pending = Math.max(0, pending - 1);
  if (answered === null) return;
  if (!answered) {
    lastReplyAt = 0;
    return;
  }
  markAwake();
};

function markAwake() {
  lastReplyAt = Date.now();
  clearTimeout(showTimer);
  showTimer = null;
  if (notice === 'starting') {
    set('ready');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => set(null), READY_FOR_MS);
  }
}

// The wake-up request in index.html, sent the moment the page opens, also
// proves the backend is up when it gets an answer (Render holds it until then).
if (typeof window !== 'undefined') {
  if (window.__bvApiAnsweredAt) lastReplyAt = window.__bvApiAnsweredAt;
  window.addEventListener('bv:api-answered', markAwake);
}


