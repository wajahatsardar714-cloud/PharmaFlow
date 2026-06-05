import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader';
import StatusPill from '../components/StatusPill';
import StatCard from '../components/StatCard';
import { apiRequest } from '../lib/api';
import { formatDate, formatNumber } from '../lib/format';

const UserAccess = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);
  const [filters, setFilters] = useState({ role: 'All', status: 'All', query: '' });

  const loadUsers = async () => {
    try {
      setError('');
      const data = await apiRequest('/api/auth/users', { auth: true });
      setUsers(data);
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggle = async (user) => {
    try {
      setActionId(user._id);
      await apiRequest(`/api/auth/users/${user._id}/status`, {
        method: 'PATCH',
        auth: true,
        body: { isActive: !user.isActive }
      });
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Update failed.');
    } finally {
      setActionId(null);
    }
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const roles = useMemo(() => {
    const roleSet = new Set(users.map((user) => user.role).filter(Boolean));
    return ['All', ...Array.from(roleSet).sort()];
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = filters.role === 'All' || user.role === filters.role;
      const matchesStatus =
        filters.status === 'All' ||
        (filters.status === 'Active' ? user.isActive : !user.isActive);
      const matchesQuery = !query ||
        [user.name, user.username, user.email, user.orgName, user.region]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      return matchesRole && matchesStatus && matchesQuery;
    });
  }, [users, filters]);

  const summary = useMemo(() => {
    const total = users.length;
    const active = users.filter((user) => user.isActive).length;
    const restricted = total - active;
    return { total, active, restricted };
  }, [users]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="User access"
        subtitle="Manage account access, roles, and user visibility."
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total users" value={formatNumber(summary.total)} />
        <StatCard label="Active" value={formatNumber(summary.active)} />
        <StatCard label="Restricted" value={formatNumber(summary.restricted)} />
      </div>

      <div className="rounded-2xl border border-tealbrand-100 bg-white/90 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px]">
            <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Search</label>
            <input
              name="query"
              className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
              placeholder="Name, email, org, or region"
              value={filters.query}
              onChange={handleFilterChange}
            />
          </div>
          <div className="min-w-[180px]">
            <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Role</label>
            <select
              name="role"
              className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
              value={filters.role}
              onChange={handleFilterChange}
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[160px]">
            <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Status</label>
            <select
              name="status"
              className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Restricted">Restricted</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-tealbrand-100 bg-white/90">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-tealbrand-50 text-xs uppercase tracking-[0.2em] text-tealbrand-700">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Organization</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={8}>
                  Loading users...
                </td>
              </tr>
            )}
            {!loading && filteredUsers.length === 0 && (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={8}>
                  No users match these filters.
                </td>
              </tr>
            )}
            {!loading &&
              filteredUsers.map((user) => (
                <tr key={user._id} className="border-t border-tealbrand-100/60">
                  <td className="px-4 py-3 text-slate-700">
                    <div className="font-medium text-slate-900">{user.name}</div>
                    <div className="text-xs text-slate-500">{user.username || '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{user.email}</td>
                  <td className="px-4 py-3 text-slate-700">{user.role}</td>
                  <td className="px-4 py-3 text-slate-700">{user.orgName || 'Regulator/Admin'}</td>
                  <td className="px-4 py-3 text-slate-700">{user.region || '—'}</td>
                  <td className="px-4 py-3">
                    <StatusPill value={user.isActive ? 'ACTIVE' : 'RESTRICTED'} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                        user.isActive
                          ? 'border border-rose-200 text-rose-700'
                          : 'border border-emerald-200 text-emerald-700'
                      }`}
                      disabled={actionId === user._id}
                      onClick={() => handleToggle(user)}
                    >
                      {actionId === user._id
                        ? 'Updating...'
                        : user.isActive
                          ? 'Restrict'
                          : 'Restore'}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserAccess;
