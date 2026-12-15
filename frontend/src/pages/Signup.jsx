import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Loader2, Eye, EyeOff, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/AuthShell';
import { returnPath } from '../lib/returnTo';
import { UNREACHABLE } from '../lib/serverStatus';

const roles = [
  { value: 'bidder', label: 'Bidder', desc: 'Bid on live lots' },
  { value: 'auctioneer', label: 'Seller', desc: 'List lots for auction' },
];

const strengthOf = (pw) => {
  if (!pw) return { level: 0, label: '' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 2) return { level: score, label: 'Weak', tone: 'bg-down', text: 'text-down' };
  if (score <= 3) return { level: score, label: 'Fair', tone: 'bg-live', text: 'text-live' };
  return { level: score, label: 'Strong', tone: 'bg-up', text: 'text-up' };
};

const Signup = () => {
  const { signup, user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = returnPath(location);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'bidder' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) navigate(destination, { replace: true });
  }, [user, destination, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signup(formData);
      addToast('Account created. Welcome to BidVerse.', 'success');
    } catch (err) {
      setError(err.response?.data?.message || (err.response ? "Your account wasn't created. Try again." : UNREACHABLE));
    } finally {
      setLoading(false);
    }
  };

  const strength = strengthOf(formData.password);

  return (
    <AuthShell
      id="signup-page"
      title="Create an account"
      subtitle="Free to join. Choose how you'll use BidVerse."
      footer={<>Already have an account? <Link to="/login" state={location.state} className="link">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset>
          <legend className="label">I want to</legend>
          <div className="grid grid-cols-2 gap-2">
            {roles.map((r) => {
              const selected = formData.role === r.value;
              return (
                <label
                  key={r.value}
                  className={`relative cursor-pointer rounded border p-3.5 transition-colors ${selected ? 'border-champagne/60 bg-champagne-wash' : 'border-line-strong hover:border-bone/25'}`}
                >
                  <input type="radio" name="role" value={r.value} checked={selected} onChange={handleChange} className="sr-only" />
                  <span className={`block text-sm font-medium ${selected ? 'text-champagne-hi' : 'text-bone'}`}>{r.label}</span>
                  <span className="block text-xs text-bone-3">{r.desc}</span>
                  {selected && <Check className="absolute right-3 top-3.5 h-4 w-4 text-champagne" />}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label className="label" htmlFor="signup-name">Full name</label>
          <input type="text" id="signup-name" name="name" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="Ada Lovelace" required className="field" />
        </div>

        <div>
          <label className="label" htmlFor="signup-email">Email</label>
          <input type="email" spellCheck={false} id="signup-email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="name@example.com" required className="field" />
        </div>

        <div>
          <label className="label" htmlFor="signup-password">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="signup-password"
              name="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              aria-describedby="signup-password-hint"
              className="field pr-11"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="btn btn-ghost absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 px-0">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div id="signup-password-hint" className="mt-2 flex items-center gap-3">
            <div className="flex flex-1 gap-1" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className={`h-0.5 flex-1 rounded-full transition-colors ${i <= strength.level ? strength.tone : 'bg-line-strong'}`} />
              ))}
            </div>
            <span className={`w-12 text-right text-xs ${strength.text || 'text-bone-3'}`}>{strength.label || '6+ chars'}</span>
          </div>
        </div>

        {error && <p role="alert" className="text-sm text-down">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full" id="signup-submit-btn">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
};

export default Signup;
