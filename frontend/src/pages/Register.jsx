import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';

const roles = [
  'Manufacturer',
  'Distributor',
  'Wholesaler/Pharmacy'
];

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Manufacturer',
    orgName: '',
    region: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Name is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (form.role !== 'Regulator/Admin' && !form.orgName.trim()) {
      nextErrors.orgName = 'Organization name is required for this role.';
    }
    if (!form.region.trim()) {
      nextErrors.region = 'Region is required.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      await apiRequest('/api/auth/register', {
        method: 'POST',
        body: {
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          orgName: form.role === 'Regulator/Admin' ? undefined : form.orgName,
          region: form.region,
          address: form.address
        }
      });
      navigate('/login', { state: { registered: 'Registration successful. Please sign in.' } });
    } catch (error) {
      setServerError(error.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 right-8 h-72 w-72 rounded-full bg-tealbrand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 -translate-x-1/4 rounded-full bg-tealbrand-500/20 blur-3xl" />
      </div>
      <div className="relative mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
        <div className="glass-panel w-full p-8 sm:p-10">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-slate-900">Create your account</h2>
            <p className="text-muted">Register your organization access</p>
          </div>

          {serverError && (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Full name</label>
              <input
                name="name"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
              />
              {errors.name && <p className="mt-2 text-xs text-red-600">{errors.name}</p>}
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                name="email"
                type="email"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.email}
                onChange={handleChange}
                placeholder="you@company.com"
              />
              {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative mt-2">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-tealbrand-700"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="mt-2 text-xs text-red-600">{errors.password}</p>}
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Confirm password</label>
              <div className="relative mt-2">
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-tealbrand-700"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Role</label>
              <select
                name="role"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.role}
                onChange={handleChange}
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Organization name</label>
              <input
                name="orgName"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.orgName}
                onChange={handleChange}
                placeholder="Organization"
                disabled={form.role === 'Regulator/Admin'}
              />
              {errors.orgName && <p className="mt-2 text-xs text-red-600">{errors.orgName}</p>}
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Region</label>
              <input
                name="region"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.region}
                onChange={handleChange}
                placeholder="Region"
              />
              {errors.region && <p className="mt-2 text-xs text-red-600">{errors.region}</p>}
            </div>
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-slate-700">Address (optional)</label>
              <input
                name="address"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                value={form.address}
                onChange={handleChange}
                placeholder="Street, city"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-tealbrand-600 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-tealbrand-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link className="font-semibold text-tealbrand-700" to="/login">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
