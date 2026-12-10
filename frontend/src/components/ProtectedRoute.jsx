import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Redirect exactly once. A plain <Navigate> re-fires on every render, and the
 * page transition keeps the leaving page rendering through its fade-out, which
 * turned a redirect into a render loop.
 */
const RedirectOnce = ({ to, state }) => {
  const navigate = useNavigate();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    navigate(to, { replace: true, state });
  }, [navigate, to, state]);
  return null;
};

/**
 * Gate for every page except the home page and sign-in/sign-up.
 * Guests go to sign-in (and come back here afterwards); `guestTo` sends them
 * somewhere else instead, e.g. an unknown link lands on the home page.
 */
const ProtectedRoute = ({ children, roles, guestTo }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page wrap" aria-busy="true">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton mt-6 h-4 w-96 max-w-full" />
        <div className="skeleton mt-12 h-72 w-full rounded-lg" />
      </div>
    );
  }

  if (!user) return guestTo ? <RedirectOnce to={guestTo} /> : <RedirectOnce to="/login" state={{ from: location }} />;

  if (roles && !roles.includes(user.role)) {
    if (import.meta.env.DEV) console.warn('Access denied. User role:', user.role, 'Required roles:', roles);
    return <RedirectOnce to="/" />;
  }

  return children;
};

export default ProtectedRoute;
