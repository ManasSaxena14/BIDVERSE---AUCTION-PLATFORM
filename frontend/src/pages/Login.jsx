import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/AuthShell';
import { returnPath } from '../lib/returnTo';
import { UNREACHABLE } from '../lib/serverStatus';

const Login = () => {
  const { login, user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Signed-in users never see this page.
  const destination = returnPath(location);
  const gated = Boolean(location.state?.from);
  useEffect(() => {
    if (user) navigate(destination, { replace: true });
  }, [user, destination, navigate]);

  useEffect(() => {
    if (searchParams.get('expired')) addToast('Your session expired. Sign in again.', 'warning');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(formData);
      addToast('Signed in', 'success');
    } catch (err) {
      setError(err.response?.data?.message || (err.response ? "That didn't work. Check your email and password." : UNREACHABLE));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      id="login-page"
      title="Sign in"
      subtitle={gated ? 'Sign in or create a free account to continue. You\'ll go straight back to the page you opened.' : "Bid, follow your lots and see when you're outbid."}
      footer={<>New to BidVerse? <Link to="/signup" state={location.state} className="link">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label" htmlFor="login-email">Email</label>
          <input type="email" spellCheck={false} id="login-email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="name@example.com" required className="field" />
        </div>

        <div>
          <label className="label" htmlFor="login-password">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="login-password"
              name="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              className="field pr-11"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="btn btn-ghost absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 px-0">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && <p id="login-error" role="alert" className="text-sm text-down">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full" id="login-submit-btn">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
};

export default Login;
