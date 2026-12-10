import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const styles = {
  success: { icon: Check, tone: 'text-up' },
  error: { icon: AlertCircle, tone: 'text-down' },
  info: { icon: Info, tone: 'text-bone-2' },
  warning: { icon: AlertTriangle, tone: 'text-live' },
};

/** Bottom-right stack on desktop, bottom-centre on phones. Enter and exit share one direction. */
const Toast = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-20 z-[100] flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-24 sm:right-6 sm:items-end"
      id="toast-container"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const s = styles[toast.type] || styles.info;
          const Icon = s.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              role={toast.type === 'error' ? 'alert' : 'status'}
              className="popover pointer-events-auto flex w-full max-w-sm items-start gap-3 py-3 pl-4 pr-2"
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.tone}`} strokeWidth={2.2} />
              <p className="flex-1 text-sm leading-snug text-bone">{toast.message}</p>
              <button onClick={() => removeToast(toast.id)} aria-label="Dismiss" className="btn btn-ghost h-7 w-7 px-0">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
