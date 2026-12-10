import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services';
import PageHeader from '../components/PageHeader';

const Row = ({ title, hint, children }) => (
  <section className="grid gap-6 border-t border-line py-10 md:grid-cols-[240px_1fr] md:gap-12">
    <div>
      <h2 className="text-sm font-semibold text-bone">{title}</h2>
      {hint && <p className="mt-1 text-xs leading-relaxed text-bone-3">{hint}</p>}
    </div>
    <div className="max-w-md">{children}</div>
  </section>
);

const EditProfile = () => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [loading, setLoading] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      addToast('Profile saved', 'success');
      navigate('/profile');
    } catch (err) {
      addToast(err.response?.data?.message || "Your profile wasn't saved. Try again.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');
    if (passwords.newPassword !== passwords.confirm) {
      setPwError("The new passwords don't match.");
      return;
    }
    setPwLoading(true);
    try {
      await authService.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      addToast('Password changed', 'success');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || "Your password wasn't changed. Check your current password.");
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="page" id="edit-profile-page">
      <div className="wrap">
        <Link to="/profile" className="inline-flex items-center gap-1 text-[13px] text-bone-3 hover:text-bone">
          <ChevronLeft className="h-3.5 w-3.5" /> Your profile
        </Link>
        <PageHeader className="mt-5" size="md" title="Settings" />

        <div className="mt-10">
          <Row title="Profile" hint="Your name appears next to your bids and on the leaderboard.">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label" htmlFor="edit-name">Name</label>
                <input id="edit-name" name="name" autoComplete="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="field" />
              </div>
              <div>
                <label className="label" htmlFor="edit-email">Email</label>
                <input type="email" spellCheck={false} id="edit-email" name="email" autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="field" />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" id="save-profile-btn">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save profile'}
              </button>
            </form>
          </Row>

          <Row title="Password" hint="Use at least 6 characters. You'll stay signed in on this device.">
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              {[
                { name: 'currentPassword', label: 'Current password', autoComplete: 'current-password' },
                { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
                { name: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
              ].map((f) => (
                <div key={f.name}>
                  <label className="label" htmlFor={`pw-${f.name}`}>{f.label}</label>
                  <input
                    type="password"
                    id={`pw-${f.name}`}
                    name={f.name}
                    value={passwords[f.name]}
                    onChange={(e) => { setPasswords({ ...passwords, [e.target.name]: e.target.value }); setPwError(''); }}
                    autoComplete={f.autoComplete}
                    minLength={f.name === 'currentPassword' ? undefined : 6}
                    required
                    className="field"
                  />
                </div>
              ))}
              {pwError && <p role="alert" className="text-sm text-down">{pwError}</p>}
              <button type="submit" disabled={pwLoading} className="btn btn-secondary">
                {pwLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Change password'}
              </button>
            </form>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
