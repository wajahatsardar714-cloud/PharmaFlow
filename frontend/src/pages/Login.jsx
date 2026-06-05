import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const successMessage = useMemo(() => location.state?.registered, [location.state]);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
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
      const payload = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      login(payload, remember);
      navigate('/app');
    } catch (error) {
      setServerError(error.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-10 h-80 w-80 rounded-full bg-tealbrand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 translate-x-1/3 rounded-full bg-tealbrand-500/20 blur-3xl" />
      </div>
      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-6 py-12">
        <div className="grid w-full gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col justify-center gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-tealbrand-100/70 px-4 py-2 text-sm font-semibold text-tealbrand-700">
              Supply Traceability Platform
            </span>
            <h1 className="text-4xl font-semibold text-slate-900 sm:text-5xl">
              Secure pharmaceutical supply chain access.
            </h1>
            <p className="text-muted text-lg">
              Sign in to manage your organization, review batches, and prepare for
              compliance workflows.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-tealbrand-100 bg-white/70 p-4">
                <p className="text-sm font-semibold text-slate-900">Role aware</p>
                <p className="text-sm text-muted">Access only what your org owns.</p>
              </div>
              <div className="rounded-2xl border border-tealbrand-100 bg-white/70 p-4">
                <p className="text-sm font-semibold text-slate-900">Audit ready</p>
                <p className="text-sm text-muted">Logs prepared for regulators.</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8 sm:p-10">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-900">Welcome back</h2>
              <p className="text-muted">Login to your account</p>
            </div>

            {successMessage && (
              <div className="mb-4 rounded-2xl border border-tealbrand-200 bg-tealbrand-50 px-4 py-3 text-sm text-tealbrand-800">
                {successMessage}
              </div>
            )}

            {serverError && (
              <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {serverError}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Password</label>
                <div className="relative mt-2">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm focus:border-tealbrand-400 focus:outline-none focus:ring-2 focus:ring-tealbrand-200"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-tealbrand-700"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-xs text-red-600">{errors.password}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-tealbrand-600 focus:ring-tealbrand-200"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                  />
                  Remember me
                </label>
                <span className="text-muted">Need access? Contact admin.</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-tealbrand-600 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-tealbrand-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              New here?{' '}
              <Link className="font-semibold text-tealbrand-700" to="/register">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
