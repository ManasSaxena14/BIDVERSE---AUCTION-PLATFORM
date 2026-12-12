import { useEffect, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2, X } from 'lucide-react';
import api from '../services/api';
import { dismissNotice, getNotice, isAwake, subscribe } from '../lib/serverStatus';

const CHECK_EVERY_MS = 5000;
const GIVE_UP_AFTER_MS = 3 * 60 * 1000;

/**
 * Shown only while the backend is still starting and someone is waiting on
 * it, then briefly to say it is ready. Never shown when it is already awake.
 */
const ServerWakeNotice = () => {
  const notice = useSyncExternalStore(subscribe, getNotice, () => null);
  const reduce = useReducedMotion();

  // While "starting" shows, keep asking, so it turns to "ready" as soon as the
  // backend is up even if the visitor's own request gave up waiting.
  useEffect(() => {
    if (notice !== 'starting') return undefined;
    const started = Date.now();
    let busy = false;
    const timer = setInterval(() => {
      if (isAwake() || busy || Date.now() - started > GIVE_UP_AFTER_MS) return;
      busy = true;
      api.get('/items', { params: { limit: 1, status: 'active' } }).catch(() => {}).finally(() => { busy = false; });
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [notice]);

  return (
    <div id="server-wake-notice" className="pointer-events-none fixed inset-x-4 top-20 z-[110] flex justify-center sm:top-24" aria-live="polite">
      <AnimatePresence mode="wait">
        {notice && (
          <motion.div
            key={notice}
            role="status"
            initial={{ opacity: 0, y: reduce ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="popover pointer-events-auto flex w-full max-w-md items-start gap-3 py-3 pl-4 pr-2"
          >
            {notice === 'starting' ? (
              <>
                <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-champagne" strokeWidth={2.2} aria-hidden="true" />
                <p className="flex-1 text-sm leading-snug text-bone">
                  Starting the server. After a quiet spell this can take up to a minute; your request will go through on its own.
                </p>
              </>
            ) : (
              <>
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-up" strokeWidth={2.2} aria-hidden="true" />
                <p className="flex-1 text-sm leading-snug text-bone">The server is ready.</p>
              </>
            )}
            <button onClick={dismissNotice} aria-label="Dismiss" className="btn btn-ghost h-7 w-7 px-0">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ServerWakeNotice;
