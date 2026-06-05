import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiRequest('/api/auth/me', { auth: true });
        setProfile(data);
        setUser(data);
      } catch (err) {
        setError('Unable to load profile details.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [setUser]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page-shell">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-tealbrand-200/40 blur-3xl" />
      </div>
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-semibold text-slate-900">Dashboard</h2>
            <p className="text-muted">Part 1 access overview</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-xl border border-tealbrand-200 px-4 py-2 text-sm font-semibold text-tealbrand-700 transition hover:border-tealbrand-300 hover:bg-tealbrand-50"
          >
            Log out
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="glass-panel grid gap-6 p-8 sm:grid-cols-2">
          {loading ? (
            <p className="text-muted">Loading profile...</p>
          ) : (
            <>
              <div>
                <p className="text-sm font-semibold text-slate-900">Name</p>
                <p className="text-muted">{profile?.name}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Email</p>
                <p className="text-muted">{profile?.email}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Role</p>
                <p className="text-muted">{profile?.role}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Organization</p>
                <p className="text-muted">{profile?.orgName || 'Regulator access'}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Region</p>
                <p className="text-muted">{profile?.region || 'N/A'}</p>
              </div>
            </>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-tealbrand-100 bg-white/70 p-5">
            <p className="text-sm font-semibold text-slate-900">Products</p>
            <p className="text-xs text-muted">Manufacturers only in later parts</p>
          </div>
          <div className="rounded-2xl border border-tealbrand-100 bg-white/70 p-5">
            <p className="text-sm font-semibold text-slate-900">Batch lots</p>
            <p className="text-xs text-muted">Coming in Part 2</p>
          </div>
          <div className="rounded-2xl border border-tealbrand-100 bg-white/70 p-5">
            <p className="text-sm font-semibold text-slate-900">Audit logs</p>
            <p className="text-xs text-muted">Regulator read-only later</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
