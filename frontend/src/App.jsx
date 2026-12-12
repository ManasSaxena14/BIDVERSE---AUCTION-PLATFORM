import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ItemProvider } from './context/ItemContext';
import { BidProvider } from './context/BidContext';
import { ToastProvider } from './context/ToastContext';
import { ReviewProvider } from './context/ReviewContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ServerWakeNotice from './components/ServerWakeNotice';
import Chatbot from './components/Chatbot';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransition from './components/fx/PageTransition';
import ScrollProgress from './components/fx/ScrollProgress';
import { scrollToTarget, scrollToTop } from './lib/scroll';

import Home from './pages/Home';
import Signup from './pages/Signup';
import Login from './pages/Login';
// Every page but the landing ones loads on demand, so the home page doesn't
// download (or parse) the charts library and the account screens. They are
// fetched in the background once the home page is idle, so moving between
// pages stays instant.
const pageLoaders = {
  ItemDetails: () => import('./pages/ItemDetails'),
  CreateItem: () => import('./pages/CreateItem'),
  UpdateItem: () => import('./pages/UpdateItem'),
  About: () => import('./pages/About'),
  Leaderboard: () => import('./pages/Leaderboard'),
  Categories: () => import('./pages/Categories'),
  CategoryItems: () => import('./pages/CategoryItems'),
  UserProfile: () => import('./pages/UserProfile'),
  EditProfile: () => import('./pages/EditProfile'),
  ViewAuctionDetails: () => import('./pages/ViewAuctionDetails'),
  ViewMyAuctions: () => import('./pages/ViewMyAuctions'),
  AdminDashboard: () => import('./pages/AdminDashboard'),
  HowItWorks: () => import('./pages/HowItWorks'),
};
const ItemDetails = lazy(pageLoaders.ItemDetails);
const CreateItem = lazy(pageLoaders.CreateItem);
const UpdateItem = lazy(pageLoaders.UpdateItem);
const About = lazy(pageLoaders.About);
const Leaderboard = lazy(pageLoaders.Leaderboard);
const Categories = lazy(pageLoaders.Categories);
const CategoryItems = lazy(pageLoaders.CategoryItems);
const UserProfile = lazy(pageLoaders.UserProfile);
const EditProfile = lazy(pageLoaders.EditProfile);
const ViewAuctionDetails = lazy(pageLoaders.ViewAuctionDetails);
const ViewMyAuctions = lazy(pageLoaders.ViewMyAuctions);
const AdminDashboard = lazy(pageLoaders.AdminDashboard);
const HowItWorks = lazy(pageLoaders.HowItWorks);


const NotFound = () => (
  <div className="page wrap flex flex-col items-start justify-center">
    <p className="kicker num">404</p>
    <h1 className="display mt-3 text-5xl sm:text-6xl">This lot isn't here</h1>
    <p className="mt-4 max-w-md text-bone-2">The page may have been withdrawn, or the link is wrong. The live auctions are still running.</p>
    <Link to="/" className="btn btn-primary mt-8">See live auctions</Link>
  </div>
);

const page = (element) => (
  <PageTransition>
    <Suspense fallback={<div className="page" aria-busy="true" />}>{element}</Suspense>
  </PageTransition>
);

const usePrefetchPages = () => {
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    // The account pages with charts are left to load when opened.
    const skip = new Set(['UserProfile', 'AdminDashboard']);
    const id = idle(
      () => Object.entries(pageLoaders).forEach(([name, load]) => !skip.has(name) && load().catch(() => {})),
      { timeout: 4000 },
    );
    return () => cancel(id);
  }, []);
};

const AnimatedRoutes = () => {
  const location = useLocation();
  usePrefetchPages();

  // In-page anchors (e.g. footer "/#live-auctions"): wait for the route
  // transition to settle, then glide to the target.
  useEffect(() => {
    if (!location.hash) return undefined;
    const timer = setTimeout(() => scrollToTarget(location.hash), 350);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return (
    <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={page(<Home />)} />
        <Route path="/signup" element={page(<Signup />)} />
        <Route path="/login" element={page(<Login />)} />
        <Route path="/items/:id" element={page(<ProtectedRoute><ItemDetails /></ProtectedRoute>)} />
        <Route path="/about" element={page(<ProtectedRoute><About /></ProtectedRoute>)} />
        <Route path="/how-it-works" element={page(<ProtectedRoute><HowItWorks /></ProtectedRoute>)} />
        <Route path="/categories" element={page(<ProtectedRoute><Categories /></ProtectedRoute>)} />
        <Route path="/leaderboard" element={page(<ProtectedRoute><Leaderboard /></ProtectedRoute>)} />
        <Route path="/auction/:id" element={page(<ProtectedRoute><ViewAuctionDetails /></ProtectedRoute>)} />
        <Route path="/category/:categoryName" element={page(<ProtectedRoute><CategoryItems /></ProtectedRoute>)} />

        <Route path="/create-item" element={page(<ProtectedRoute roles={['auctioneer', 'superadmin']}><CreateItem /></ProtectedRoute>)} />
        <Route path="/update-item/:id" element={page(<ProtectedRoute><UpdateItem /></ProtectedRoute>)} />
        <Route path="/profile" element={page(<ProtectedRoute roles={['bidder', 'auctioneer', 'superadmin']}><UserProfile /></ProtectedRoute>)} />
        <Route path="/edit-profile" element={page(<ProtectedRoute roles={['bidder', 'auctioneer', 'superadmin']}><EditProfile /></ProtectedRoute>)} />
        <Route path="/my-auctions" element={page(<ProtectedRoute roles={['auctioneer', 'superadmin']}><ViewMyAuctions /></ProtectedRoute>)} />
        <Route path="/admin-dashboard" element={page(<ProtectedRoute roles={['superadmin']}><AdminDashboard /></ProtectedRoute>)} />

        <Route path="*" element={page(<ProtectedRoute guestTo="/"><NotFound /></ProtectedRoute>)} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <ItemProvider>
            <BidProvider>
              <ReviewProvider>
                <ToastProvider>
                  <div className="relative min-h-screen bg-ink-950">
                    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-champagne focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-champagne-ink">Skip to content</a>
                    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[60vh] bg-[radial-gradient(ellipse_at_top,rgba(201,168,106,0.07),transparent_70%)]" />
                    <ScrollProgress />
                    <Navbar />
                    <main id="main-content">
                    <AnimatedRoutes />
                    </main>
                    <Footer />
                    <Toast />
                    <ServerWakeNotice />
                    <Chatbot />
                  </div>
                </ToastProvider>
              </ReviewProvider>
            </BidProvider>
          </ItemProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
