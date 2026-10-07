import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Gavel, TrendingUp, Clock, Trophy, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { authService } from '../services';
import { useAuth } from '../context/AuthContext';
import { EASE_OUT_EXPO } from '../lib/env';

const POLL_MS = 60 * 1000;

const TYPE_STYLE = {
  outbid: { icon: AlertTriangle, color: 'text-red-400 bg-red-500/10' },
  leading: { icon: TrendingUp, color: 'text-neon-green bg-neon-green-dim' },
  ending: { icon: Clock, color: 'text-gold bg-gold-100' },
  won: { icon: Trophy, color: 'text-gold bg-gold-100' },
  new_bid: { icon: Gavel, color: 'text-neon-purple bg-neon-purple-dim' },
  closed: { icon: CheckCircle2, color: 'text-neon-cyan bg-neon-cyan-dim' },
};

const formatTime = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  if (diff < 0) return `in ${Math.max(1, Math.round(-diff / 3600000))}h`;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
};

const seenKey = (userId) => `bidverse:notif-seen:${userId}`;

/**
 * Live activity feed backed by GET /auth/notifications (outbid, leading,
 * ending soon, won, new bids on your listings). "Unread" is per-user and kept
 * client-side as the timestamp of the last time the panel was opened.
 */
const NotificationDropdown = () => {
  const { user } = useAuth();
  const userId = user?.id;
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [lastSeen, setLastSeen] = useState(0);
  const dropdownRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await authService.getNotifications();
      setNotifications(res.notifications || []);
    } catch {
      /* a failed poll just keeps the previous list */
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
    const timer = setInterval(() => !document.hidden && load(), POLL_MS);
    return () => clearInterval(timer);
  }, [userId, load]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unread = notifications.filter((n) => new Date(n.time).getTime() > lastSeen && new Date(n.time) <= Date.now()).length;

  const toggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      load();
      const now = Date.now();
      try {
        localStorage.setItem(seenKey(userId), String(now));
      } catch {
        /* storage unavailable — badge just reappears next visit */
      }
      // Keep the badge visible while the panel is open; clear it on close.
    } else {
      setLastSeen(Date.now());
    }
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={toggle}
        className="relative p-2 rounded-xl hover:bg-white/5 transition-colors"
        id="notification-bell"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5 text-text-secondary hover:text-gold transition-colors" />
        <AnimatePresence>
          {unread > 0 && !isOpen && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-gold rounded-full flex items-center justify-center shadow-glow-gold-sm"
            >
              <span className="text-[9px] font-bold text-bg-deep">{Math.min(unread, 9)}{unread > 9 ? '+' : ''}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            style={{ transformOrigin: 'top right' }}
            // Phones: pinned to the viewport with side margins (anchoring to the
            // bell pushed it off-screen). Desktop: classic dropdown under the bell.
            className="fixed inset-x-4 top-[4.5rem] lg:absolute lg:inset-x-auto lg:right-0 lg:top-full lg:mt-3 lg:w-96 glass-card overflow-hidden z-50 shadow-glass-lg"
          >
            <div className="p-4 border-b border-glass-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
              <span className="badge-gold text-[10px]">{notifications.length} total</span>
            </div>

            <div className="max-h-96 overflow-y-auto hide-scrollbar" data-lenis-prevent>
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-8 h-8 text-text-muted mx-auto mb-3" />
                  <p className="text-sm text-text-secondary">You&apos;re all caught up</p>
                  <p className="text-xs text-text-muted mt-1">Bid on an auction to start receiving updates.</p>
                </div>
              ) : (
                notifications.map((notif, i) => {
                  const style = TYPE_STYLE[notif.type] || TYPE_STYLE.leading;
                  const Icon = style.icon;
                  const isNew = new Date(notif.time).getTime() > lastSeen;
                  return (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(i, 8) * 0.04, duration: 0.4, ease: EASE_OUT_EXPO }}
                    >
                      <Link
                        to={notif.link || '/'}
                        onClick={() => setIsOpen(false)}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-white/[0.04] transition-colors border-b border-glass-border last:border-b-0"
                      >
                        <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text-primary flex items-center gap-2">
                            {notif.title}
                            {isNew && <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />}
                          </p>
                          <p className="text-xs text-text-muted line-clamp-2">{notif.subtitle}</p>
                        </div>
                        <span className="text-[10px] text-text-dim whitespace-nowrap mt-1">{formatTime(notif.time)}</span>
                      </Link>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationDropdown;
