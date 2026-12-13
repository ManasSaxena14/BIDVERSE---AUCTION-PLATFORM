import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Gavel, TrendingUp, Clock, Trophy, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { authService } from '../services';
import { useAuth } from '../context/AuthContext';
import { relativeTime } from '../lib/format';
import { onReturn, shouldRefresh } from '../lib/activity';

const POLL_MS = 60 * 1000;

const TYPE_STYLE = {
  outbid: { icon: AlertTriangle, tone: 'text-down' },
  leading: { icon: TrendingUp, tone: 'text-up' },
  ending: { icon: Clock, tone: 'text-live' },
  won: { icon: Trophy, tone: 'text-champagne-hi' },
  new_bid: { icon: Gavel, tone: 'text-bone-2' },
  closed: { icon: CheckCircle2, tone: 'text-bone-2' },
};

const seenKey = (userId) => `bidverse:notif-seen:${userId}`;

/**
 * Activity feed backed by GET /auth/notifications (outbid, leading, ending
 * soon, won, new bids on your listings). "Unread" is per user and kept
 * client-side as the time the panel was last opened.
 */
const NotificationDropdown = () => {
  const { user } = useAuth();
  const userId = user?.id;
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [lastSeen, setLastSeen] = useState(0);
  const dropdownRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await authService.getNotifications();
      setNotifications(res.notifications || []);
    } catch {
      /* a failed poll keeps the previous list */
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    try {
      setLastSeen(Number(localStorage.getItem(seenKey(userId))) || 0);
    } catch {
      setLastSeen(0);
    }
    load();
    const timer = setInterval(() => shouldRefresh() && load(), POLL_MS);
    const stopListening = onReturn(load);
    return () => {
      clearInterval(timer);
      stopListening();
    };
  }, [userId, load]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const unread = notifications.filter((n) => new Date(n.time).getTime() > lastSeen && new Date(n.time) <= Date.now()).length;

  const toggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      load();
      try {
        localStorage.setItem(seenKey(userId), String(Date.now()));
      } catch {
        /* storage unavailable: the badge just reappears next visit */
      }
    } else {
      setLastSeen(Date.now());
    }
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={toggle}
        className="btn btn-ghost btn-icon relative"
        id="notification-bell"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={isOpen}
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} />
        {unread > 0 && !isOpen && (
          <span className="num absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-medium text-champagne-ink">
            {Math.min(unread, 9)}{unread > 9 ? '+' : ''}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: 'top right' }}
            className="popover fixed inset-x-4 top-[4.25rem] z-50 overflow-hidden lg:absolute lg:inset-x-auto lg:right-0 lg:top-full lg:mt-2 lg:w-96"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-sm font-semibold text-bone">Notifications</h2>
              {notifications.length > 0 && <span className="num text-xs text-bone-3">{notifications.length}</span>}
            </div>

            <div className="max-h-[26rem] overflow-y-auto overscroll-contain">
              {!loaded ? (
                <div className="space-y-3 p-4">
                  {[0, 1, 2].map((i) => <div key={i} className="skeleton h-10 w-full" />)}
                </div>
              ) : notifications.length === 0 ? (
                <div className="px-6 py-10 text-center">
                  <p className="text-sm text-bone">You're up to date</p>
                  <p className="mt-1 text-xs text-bone-3">Bid on a lot and you'll hear when you're outbid or win.</p>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {notifications.map((notif) => {
                    const s = TYPE_STYLE[notif.type] || TYPE_STYLE.leading;
                    const Icon = s.icon;
                    const isNew = new Date(notif.time).getTime() > lastSeen;
                    return (
                      <li key={notif.id}>
                        <Link
                          to={notif.link || '/'}
                          onClick={() => setIsOpen(false)}
                          className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]"
                        >
                          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.tone}`} strokeWidth={1.9} />
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-2 text-sm text-bone">
                              {notif.title}
                              {isNew && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-champagne" aria-label="New" />}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-bone-3">{notif.subtitle}</p>
                          </div>
                          <span className="num whitespace-nowrap text-2xs text-bone-4">{relativeTime(notif.time)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationDropdown;
