import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, LogOut, ChevronDown, User, Settings, PlusCircle, ListOrdered, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import Logo from './Logo';
import Avatar from './ui/Avatar';

const navLinks = [
  { to: '/', label: 'Live auctions', end: true },
  { to: '/categories', label: 'Categories' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/how-it-works', label: 'How it works' },
];

const roleLabel = { superadmin: 'Administrator', auctioneer: 'Seller', bidder: 'Bidder' };

const menuItem = 'flex h-10 items-center gap-3 rounded px-3 text-sm text-bone-2 transition-colors hover:bg-white/[0.05] hover:text-bone';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setIsProfileOpen(false);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/?search=${encodeURIComponent(q)}`);
    setSearchQuery('');
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'superadmin';
  const canSell = user?.role === 'auctioneer' || isAdmin;

  const accountLinks = user
    ? [
        { to: '/profile', label: 'Your profile', icon: User },
        ...(canSell
          ? [
              { to: '/my-auctions', label: 'Your listings', icon: ListOrdered },
              { to: '/create-item', label: 'List a lot', icon: PlusCircle },
            ]
          : []),
        ...(isAdmin ? [{ to: '/admin-dashboard', label: 'Admin', icon: Shield }] : []),
        { to: '/edit-profile', label: 'Settings', icon: Settings },
      ]
    : [];

  return (
    <>
      <header
        id="main-navbar"
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
          scrolled || isOpen ? 'border-line bg-ink-950/90 backdrop-blur-md' : 'border-transparent bg-ink-950/80 backdrop-blur-md'
        }`}
      >
        <div className="wrap flex h-16 items-center gap-8">
          <Link to="/" aria-label="BidVerse home" id="navbar-logo" className="shrink-0 rounded">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden h-16 items-stretch gap-7 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `group/nav relative flex items-center text-sm font-medium transition-colors ${isActive ? 'text-bone' : 'text-bone-3 hover:text-bone'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {!isActive && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-bone/40 transition-transform duration-300 group-hover/nav:scale-x-100" />}
                    {isActive && (
                      <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-px h-px bg-champagne" transition={{ type: 'spring', duration: 0.35, bounce: 0 }} />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <form onSubmit={handleSearch} role="search" className="relative mr-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-3" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lots…"
                aria-label="Search lots"
                className="field h-9 w-56 pl-9 text-[13px] xl:w-64"
                id="navbar-search"
              />
            </form>

            {user ? (
              <>
                <NotificationDropdown />
                <div ref={profileRef} className="relative">
                  <button
                    onClick={() => setIsProfileOpen((v) => !v)}
                    className="flex h-10 items-center gap-2 rounded pl-1 pr-2 transition-colors hover:bg-white/[0.05]"
                    id="profile-dropdown-btn"
                    aria-expanded={isProfileOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                  >
                    <Avatar name={user.name} size="sm" />
                    <ChevronDown className={`h-4 w-4 text-bone-3 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: -4, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                        style={{ transformOrigin: 'top right' }}
                        className="popover absolute right-0 top-full mt-2 w-64 p-1.5"
                      >
                        <div className="border-b border-line px-3 pb-3 pt-2">
                          <p className="truncate text-sm font-medium text-bone">{user.name}</p>
                          <p className="truncate text-xs text-bone-3">{user.email}</p>
                          <p className="mt-2 text-xs text-champagne-hi">{roleLabel[user.role]}</p>
                        </div>
                        <div className="py-1.5">
                          {accountLinks.map(({ to, label, icon: Icon }) => (
                            <Link key={to} to={to} role="menuitem" className={menuItem}>
                              <Icon className="h-4 w-4" strokeWidth={1.8} /> {label}
                            </Link>
                          ))}
                        </div>
                        <div className="border-t border-line pt-1.5">
                          <button onClick={handleLogout} role="menuitem" className={`${menuItem} w-full hover:!text-down`}>
                            <LogOut className="h-4 w-4" strokeWidth={1.8} /> Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" id="login-btn">Sign in</Link>
                <Link to="/signup" className="btn btn-primary" id="signup-btn">Start bidding</Link>
              </>
            )}
          </div>

          <div className="ml-auto flex items-center gap-1 lg:hidden">
            {user && <NotificationDropdown />}
            <button
              onClick={() => setIsOpen((v) => !v)}
              className="btn btn-ghost btn-icon"
              id="mobile-menu-btn"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain bg-ink-950 lg:hidden"
          >
            <motion.div
              initial={{ y: -8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="wrap flex min-h-full flex-col py-6"
            >
              <form onSubmit={handleSearch} role="search" className="relative mb-6">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-3" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lots…"
                  aria-label="Search lots"
                  className="field h-12 pl-10"
                />
              </form>

              <nav aria-label="Main" className="flex flex-col">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) => `display flex h-14 items-center border-b border-line text-[28px] ${isActive ? '!text-champagne-hi' : ''}`}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-auto pt-10">
                {user ? (
                  <>
                    <div className="mb-3 flex items-center gap-3 px-1">
                      <Avatar name={user.name} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-champagne-hi">{roleLabel[user.role]}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {accountLinks.map(({ to, label, icon: Icon }) => (
                        <Link key={to} to={to} className={`${menuItem} h-11`}>
                          <Icon className="h-4 w-4" strokeWidth={1.8} /> {label}
                        </Link>
                      ))}
                      <button onClick={handleLogout} className={`${menuItem} h-11 w-full`}>
                        <LogOut className="h-4 w-4" strokeWidth={1.8} /> Sign out
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link to="/login" className="btn btn-secondary btn-lg">Sign in</Link>
                    <Link to="/signup" className="btn btn-primary btn-lg">Start bidding</Link>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
