import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import Skeleton from '../components/Skeleton';
import StatCard from '../components/StatCard';
import { formatNumber } from '../lib/format';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formReady, setFormReady] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState({});
  const [summary, setSummary] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    region: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiRequest('/api/auth/me', { auth: true });
        updateUser(data);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [updateUser]);

  useEffect(() => {
    if (!user || formReady) return;
    setForm({
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      region: user.region || '',
      password: '',
      confirmPassword: ''
    });
    setFormReady(true);
  }, [user, formReady]);

  useEffect(() => {
    if (user?.role !== 'Regulator/Admin') return;
    const loadSummary = async () => {
      try {
        const data = await apiRequest('/api/analytics/overview', { auth: true });
        setSummary(data);
      } catch (error) {
        setSummary(null);
      }
    };
    loadSummary();
  }, [user?.role]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setDirty(true);
  };

  const displayValue = (value) => (value ? value : '—');

  const displayProfile = formReady
    ? {
        name: form.name || user?.name || '',
        username: form.username || user?.username || '',
        email: form.email || user?.email || '',
        region: form.region || user?.region || ''
      }
    : user;

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.password) {
      if (form.password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }
      if (form.password !== form.confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccessMessage('');
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      username: form.username.trim(),
      region: form.region.trim()
    };
    if (!payload.username) payload.username = '';
    if (!payload.region) payload.region = '';
    if (form.password) payload.password = form.password;

    try {
      setSaving(true);
      const updated = await apiRequest('/api/auth/profile', {
        method: 'PUT',
        auth: true,
        body: payload
      });
      updateUser(updated);
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setDirty(false);
      setSuccessMessage('Profile updated successfully.');
    } catch (error) {
      setServerError(error.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Account settings" subtitle="Update your profile and login details." />
      {loading ? (
        <Skeleton lines={4} />
      ) : (
        <div className="grid gap-6">
          <div className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Full name</p>
              <p className="mt-2 text-sm text-slate-800">{displayValue(displayProfile?.name)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Username</p>
              <p className="mt-2 text-sm text-slate-800">{displayValue(displayProfile?.username)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Email</p>
              <p className="mt-2 text-sm text-slate-800">{displayValue(displayProfile?.email)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Region</p>
              <p className="mt-2 text-sm text-slate-800">{displayValue(displayProfile?.region)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Role</p>
              <p className="mt-2 text-sm text-slate-800">{user?.role}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Organization</p>
              <p className="mt-2 text-sm text-slate-800">{user?.orgName || 'Regulator/Admin'}</p>
            </div>
            {dirty && (
              <div className="sm:col-span-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                Unsaved changes are reflected above.
              </div>
            )}
          </div>

          {user?.role === 'Regulator/Admin' && summary && (
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Total shipments" value={formatNumber(summary.shipments)} />
              <StatCard label="Inventory items" value={formatNumber(summary.inventoryItems)} />
              <StatCard label="Active batches" value={formatNumber(summary.batches)} />
            </div>
          )}

          <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2" onSubmit={handleSubmit}>
            {successMessage && (
              <div className="sm:col-span-2 rounded-2xl border border-tealbrand-200 bg-tealbrand-50 px-4 py-3 text-sm text-tealbrand-700">
                {successMessage}
              </div>
            )}
            {serverError && (
              <div className="sm:col-span-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {serverError}
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-slate-700">Full name</label>
              <input
                name="name"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && <p className="mt-2 text-xs text-red-600">{errors.name}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Username</label>
              <input
                name="username"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.username}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                name="email"
                type="email"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.email}
                onChange={handleChange}
              />
              {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Region</label>
              <input
                name="region"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.region}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">New password</label>
              <input
                name="password"
                type="password"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.password}
                onChange={handleChange}
                placeholder="Leave blank to keep current"
              />
              {errors.password && <p className="mt-2 text-xs text-red-600">{errors.password}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Confirm password</label>
              <input
                name="confirmPassword"
                type="password"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter new password"
              />
              {errors.confirmPassword && (
                <p className="mt-2 text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>
            <button
              type="submit"
              className="sm:col-span-2 rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
