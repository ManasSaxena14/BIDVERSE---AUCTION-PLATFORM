import { API_URL } from './apiUrl';

/**
 * Whether the backend is up, as seen by this tab.
 *
 * The free Render backend sleeps when nobody uses the site and takes up to a
 * minute to start; while it starts, Render holds each request open. When the
 * month's free allowance runs out, Render instead refuses requests at once.
 * The API client reports every request here, and the notice follows:
 *
 *   starting  a request has been waiting a while and nothing has answered yet
 *   ready     the first answer after "starting" or "down" (hides by itself)
 *   down      a request gave up without reaching the backend
 *
 * While the backend is answering, nothing shows.
 */
// A cold start takes 20 s or more; a slow but awake server answers well
// within this, so the notice never flashes for an ordinary slow request.
const SHOW_AFTER_MS = 5000;
const READY_FOR_MS = 4000;
// Render puts the backend to sleep after 15 minutes without requests, so a
// reply older than this no longer proves it is awake.
const TRUST_REPLY_FOR_MS = 10 * 60 * 1000;
const PROBE_TIMEOUT_MS = 60 * 1000;
const WAIT_LIMIT_MS = 90 * 1000;

/** For forms: shown when a request never reached the backend. */
export const UNREACHABLE = "The auction server can't be reached right now. Please try again later.";

let lastReplyAt = 0;
let notice = null; // null | 'starting' | 'ready' | 'down'
let downDismissed = false;
let pending = 0;
let showTimer = null;
let hideTimer = null;
const listeners = new Set();

const set = (next) => {
  if (next === notice) return;
  clearTimeout(hideTimer);
  notice = next;
  listeners.forEach((fn) => fn());
};

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const getNotice = () => notice;
export const dismissNotice = () => {
  if (notice === 'down') downDismissed = true;
  set(null);
};

/** True when the backend has replied recently enough to still be running. */
export const isAwake = () => Date.now() - lastReplyAt < TRUST_REPLY_FOR_MS;

const stopTimer = () => {
  clearTimeout(showTimer);
  showTimer = null;
};
const startTimer = () => {
  stopTimer();
  showTimer = setTimeout(() => {
    showTimer = null;
    if (!isAwake() && pending > 0 && notice !== 'down') set('starting');
  }, SHOW_AFTER_MS);
};

const markAwake = () => {
  lastReplyAt = Date.now();
  downDismissed = false;
  stopTimer();
  if (notice === 'starting' || notice === 'down') {
    set('ready');
    hideTimer = setTimeout(() => set(null), READY_FOR_MS);
  }
};

/** A request to the API has started. */
export const requestStarted = () => {
  pending += 1;
  if (!isAwake() && !showTimer) startTimer();
};

/** A request failed and will be tried again: a refusal is not a slow start. */
export const requestRetrying = () => {
  if (showTimer) startTimer();
};

/**
 * A request finished: `answered` is true when the backend itself replied,
 * false when it could not be reached, null when the request was cancelled.
 */
export const requestSettled = (answered) => {
  pending = Math.max(0, pending - 1);
  if (answered === null) return;
  if (answered) {
    markAwake();
    return;
  }
  lastReplyAt = 0;
  stopTimer();
  if (!downDismissed) set('down');
};

/**
 * Ask the backend's liveness route whether it is up. The reply is about 100
 * bytes and never touches the database. Only a readable reply counts: the
 * browser hides Render's own "suspended" and "bad gateway" pages from the app.
 */
export const probe = async () => {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), PROBE_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}/live`, { cache: 'no-store', signal: abort.signal });
    if ([502, 503, 504].includes(res.status)) return false;
    markAwake();
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Resolves once the backend is up, or after it has refused six times
 * (about 10 seconds). Sign-ins and bids wait on this before they are sent, so they are
 * sent exactly once and never have to be repeated.
 */
let waiting = null;
export const waitUntilAwake = () => {
  if (isAwake()) return Promise.resolve(true);
  waiting ||= (async () => {
    const started = Date.now();
    let refusals = 0;
    while (Date.now() - started < WAIT_LIMIT_MS) {
      const asked = Date.now();
      // eslint-disable-next-line no-await-in-loop
      if ((await probe()) || isAwake()) return true;
      if (Date.now() - asked < 3000) {
        refusals += 1;
        if (refusals >= 6) return false;
        requestRetrying();
      }
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    return false;
  })().finally(() => {
    waiting = null;
  });
  return waiting;
};

// The wake-up request in index.html, sent the moment the page opens, also
// proves the backend is up when it gets an answer.
if (typeof window !== 'undefined') {
  if (window.__bvApiAnsweredAt) lastReplyAt = window.__bvApiAnsweredAt;
  window.addEventListener('bv:api-answered', markAwake);
}
