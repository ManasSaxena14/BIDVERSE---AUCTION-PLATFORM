import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Home as HomeIcon } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ItemProvider } from './context/ItemContext';
import { BidProvider } from './context/BidContext';
import { ToastProvider } from './context/ToastContext';
import { ReviewProvider } from './context/ReviewContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import Chatbot from './components/Chatbot';
import ProtectedRoute from './components/ProtectedRoute';
import SmoothScroll from './components/fx/SmoothScroll';
import ScrollProgress from './components/fx/ScrollProgress';
import CustomCursor from './components/fx/CustomCursor';
import Preloader from './components/fx/Preloader';
import PageTransition from './components/fx/PageTransition';
import { scrollToTarget, scrollToTop } from './lib/scroll';

import Home from './pages/Home';
import Signup from './pages/Signup';
import Login from './pages/Login';
import ItemDetails from './pages/ItemDetails';
import CreateItem from './pages/CreateItem';
import UpdateItem from './pages/UpdateItem';
import About from './pages/About';
import Leaderboard from './pages/Leaderboard';
import Categories from './pages/Categories';
import CategoryItems from './pages/CategoryItems';
import UserProfile from './pages/UserProfile';
import EditProfile from './pages/EditProfile';
import ViewAuctionDetails from './pages/ViewAuctionDetails';
import ViewMyAuctions from './pages/ViewMyAuctions';
import AdminDashboard from './pages/AdminDashboard';
import HowItWorks from './pages/HowItWorks';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
    <div className="absolute inset-0 bg-grid opacity-60" />
    <div className="text-center relative z-10">
      <h1 className="text-[9rem] sm:text-[13rem] leading-none font-black gradient-text-shine font-display">404</h1>
      <p className="text-text-secondary text-lg mb-8 mt-6">This lot has been withdrawn — the page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-gold inline-flex">
        <HomeIcon className="w-4 h-4" /> Back to the auction floor
      </Link>
    </div>
  </div>
);

const page = (element) => <PageTransition>{element}</PageTransition>;

const AnimatedRoutes = () => {
  const location = useLocation();

  // In-page anchors (e.g. footer "/#live-auctions"): wait for the route
  // transition to settle, then glide to the target.
  useEffect(() => {
    if (!location.hash) return undefined;
    const timer = setTimeout(() => scrollToTarget(location.hash), 900);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return (
    <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={page(<Home />)} />
        <Route path="/signup" element={page(<Signup />)} />
        <Route path="/login" element={page(<Login />)} />
        <Route path="/items/:id" element={page(<ProtectedRoute><ItemDetails /></ProtectedRoute>)} />
        <Route path="/about" element={page(<About />)} />
        <Route path="/how-it-works" element={page(<HowItWorks />)} />
        <Route path="/categories" element={page(<Categories />)} />
        <Route path="/leaderboard" element={page(<Leaderboard />)} />
        <Route path="/auction/:id" element={page(<ProtectedRoute><ViewAuctionDetails /></ProtectedRoute>)} />
        <Route path="/category/:categoryName" element={page(<CategoryItems />)} />

        <Route path="/create-item" element={page(<ProtectedRoute roles={['auctioneer', 'superadmin']}><CreateItem /></ProtectedRoute>)} />
        <Route path="/update-item/:id" element={page(<ProtectedRoute><UpdateItem /></ProtectedRoute>)} />
        <Route path="/profile" element={page(<ProtectedRoute roles={['bidder', 'auctioneer', 'superadmin']}><UserProfile /></ProtectedRoute>)} />
        <Route path="/edit-profile" element={page(<ProtectedRoute roles={['bidder', 'auctioneer', 'superadmin']}><EditProfile /></ProtectedRoute>)} />
        <Route path="/my-auctions" element={page(<ProtectedRoute roles={['auctioneer', 'superadmin']}><ViewMyAuctions /></ProtectedRoute>)} />
        <Route path="/admin-dashboard" element={page(<ProtectedRoute roles={['superadmin']}><AdminDashboard /></ProtectedRoute>)} />

        <Route path="*" element={page(<NotFound />)} />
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
                  <div className="min-h-screen bg-bg-deep relative">
                    <Preloader />
                    <SmoothScroll />
                    <ScrollProgress />
                    <CustomCursor />
                    <div className="ambient-glow" />
                    <Navbar />
                    <AnimatedRoutes />
                    <Footer />
                    <Toast />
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
