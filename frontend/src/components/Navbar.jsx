import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import Magnetic from './fx/Magnetic';
import { startScroll, stopScroll } from '../lib/scroll';
import { EASE_OUT_EXPO } from '../lib/env';
import Logo from './Logo';
import {
  Menu, X, Search, User, LogOut, ChevronDown,
  Home, LayoutGrid, Trophy, PlusCircle, Settings, Shield,
  ListOrdered, ArrowRight,
} from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
];

const roleBadge = {
  superadmin: { label: 'ADMIN', class: 'badge-danger' },
  auctioneer: { label: 'SELLER', class: 'badge-purple' },
  bidder: { label: 'BIDDER', class: 'badge-green' },
};

const menuItemClass =
  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const profileRef = useRef(null);
  const { scrollY } = useScroll();

  // Condense once scrolled; tuck away when scrolling down, return on scroll up.
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setIsScrolled(latest > 20);
    setHidden(latest > previous && latest > 240 && !isOpen);
  });

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  // Lock page scroll (native + Lenis) while the full-screen menu is open.
  useEffect(() => {
    if (!isOpen) return undefined;
    stopScroll();
    document.body.style.overflow = 'hidden';
    return () => {
      startScroll();
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;
  const isAdmin = user?.role === 'superadmin';
  const canSell = user?.role === 'auctioneer' || isAdmin;

  return (
    <>
      <motion.nav
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
          isScrolled ? 'glass-navbar shadow-glass' : 'bg-transparent border-b border-transparent'
        }`}
        id="main-navbar"
      >
        <div className="section-container">
          <div className={`flex items-center justify-between transition-[height] duration-500 ease-out-expo ${isScrolled ? 'h-16' : 'h-20'}`}>
            {/* Logo */}
            <Link to="/" aria-label="BidVerse home" id="navbar-logo">
              <Logo size={42} tagline className="[&>span:last-child]:hidden sm:[&>span:last-child]:flex" />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1 p-1 rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-md">
              {[...navLinks, ...(isAdmin ? [{ to: '/admin-dashboard', label: 'Admin', icon: Shield, danger: true }] : [])].map((link) => {
                const IconComp = link.icon;
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`relative px-4 py-2 rounded-xl text-[13px] font-bold uppercase tracking-widest font-display flex items-center gap-2 transition-colors duration-300 ${
                      active
                        ? link.danger ? 'text-danger' : 'text-gold'
                        : link.danger ? 'text-danger/70 hover:text-danger' : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className={`absolute inset-0 rounded-xl border ${link.danger ? 'bg-danger/10 border-danger/30' : 'bg-gold-100 border-gold/20 shadow-glow-gold-sm'}`}
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <IconComp className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Search + Actions */}
            <div className="hidden lg:flex items-center gap-3">
              <form onSubmit={handleSearch} className="relative group/search">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted group-focus-within/search:text-gold transition-colors" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search auctions..."
                  aria-label="Search auctions"
                  className="w-44 pl-9 pr-4 py-2 rounded-xl text-sm glass-input focus:w-64"
                  id="navbar-search"
                />
              </form>

              {user ? (
                <>
                  <NotificationDropdown />

                  <div ref={profileRef} className="relative">
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/5 transition-all duration-300"
                      id="profile-dropdown-btn"
                      aria-expanded={isProfileOpen}
                      aria-haspopup="menu"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center shadow-glow-gold-sm">
                        <span className="text-sm font-bold text-bg-deep">{user.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="text-left hidden xl:block">
                        <p className="text-sm font-medium text-text-primary leading-tight">{user.name}</p>
                        <span className={`${roleBadge[user.role]?.class} text-[9px] py-0.5 px-1.5`}>
                          {roleBadge[user.role]?.label}
                        </span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-text-muted transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <motion.div
                          role="menu"
                          initial={{ opacity: 0, y: -10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.96 }}
                          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                          style={{ transformOrigin: 'top right' }}
                          className="absolute right-0 top-full mt-3 w-60 glass-card overflow-hidden shadow-glass-lg"
                        >
                          <div className="p-4 border-b border-glass-border bg-gradient-to-br from-gold/[0.06] to-transparent">
                            <p className="text-sm font-semibold text-text-primary">{user.name}</p>
                            <p className="text-xs text-text-muted truncate">{user.email}</p>
                          </div>
                          <div className="p-2">
                            <Link to="/profile" className={menuItemClass}><User className="w-4 h-4" /> Profile</Link>
                            {canSell && (
                              <>
                                <Link to="/create-item" className={menuItemClass}><PlusCircle className="w-4 h-4" /> Create Auction</Link>
                                <Link to="/my-auctions" className={menuItemClass}><ListOrdered className="w-4 h-4" /> My Auctions</Link>
                              </>
                            )}
                            {isAdmin && (
                              <Link to="/admin-dashboard" className={menuItemClass}><Shield className="w-4 h-4" /> Admin Panel</Link>
                            )}
                            <Link to="/edit-profile" className={menuItemClass}><Settings className="w-4 h-4" /> Settings</Link>
                          </div>
                          <div className="p-2 border-t border-glass-border">
                            <button
                              onClick={handleLogout}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full"
                            >
                              <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-ghost text-sm" id="login-btn">Sign In</Link>
                  <Magnetic strength={0.25}>
                    <Link to="/signup" className="btn-gold text-sm py-2 px-5" id="signup-btn">Get Started</Link>
                  </Magnetic>
                </div>
              )}
            </div>

            {/* Mobile: notifications + menu toggle */}
            {user && (
              <div className="lg:hidden ml-auto mr-1">
                <NotificationDropdown />
              </div>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden relative z-[60] p-2 rounded-xl hover:bg-white/5 transition-colors"
              id="mobile-menu-btn"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6 text-text-primary" /> : <Menu className="w-6 h-6 text-text-primary" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 36px) 36px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className="lg:hidden fixed inset-0 z-[49] bg-black/95 backdrop-blur-2xl overflow-y-auto"
            data-lenis-prevent
          >
            <div className="absolute inset-0 bg-grid opacity-50" />
            <div className="relative section-container pt-28 pb-12 min-h-full flex flex-col">
              <motion.form
                onSubmit={handleSearch}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.6, ease: EASE_OUT_EXPO } }}
                className="relative mb-8"
              >
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search auctions..."
                  aria-label="Search auctions"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl glass-input"
                />
              </motion.form>

              <nav className="flex flex-col gap-1">
                {[...navLinks, ...(canSell ? [{ to: '/create-item', label: 'Create Auction', icon: PlusCircle }] : []), ...(isAdmin ? [{ to: '/admin-dashboard', label: 'Admin Panel', icon: Shield }] : [])].map((link, i) => {
                  const IconComp = link.icon;
                  return (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0, transition: { delay: 0.3 + i * 0.07, duration: 0.6, ease: EASE_OUT_EXPO } }}
                    >
                      <Link
                        to={link.to}
                        className={`flex items-center justify-between py-4 border-b border-white/5 font-display text-3xl font-black tracking-tight ${
                          isActive(link.to) ? 'text-gold' : 'text-text-primary'
                        }`}
                      >
                        <span className="flex items-center gap-4">
                          <IconComp className="w-6 h-6 text-text-muted" />
                          {link.label}
                        </span>
                        <ArrowRight className="w-5 h-5 text-text-muted" />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div
                className="mt-auto pt-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.6 } }}
              >
                {user ? (
                  <div className="space-y-2">
                    <Link to="/profile" className={menuItemClass}><User className="w-5 h-5" /> Profile</Link>
                    <Link to="/edit-profile" className={menuItemClass}><Settings className="w-5 h-5" /> Settings</Link>
                    {canSell && <Link to="/my-auctions" className={menuItemClass}><ListOrdered className="w-5 h-5" /> My Auctions</Link>}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 w-full transition-colors"
                    >
                      <LogOut className="w-5 h-5" /> Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <Link to="/login" className="flex-1 btn-ghost py-3.5 border border-glass-border-light rounded-xl justify-center">Sign In</Link>
                    <Link to="/signup" className="flex-1 btn-gold py-3.5">Get Started</Link>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
