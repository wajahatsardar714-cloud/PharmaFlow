import { useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import Skeleton from '../components/Skeleton';
import { formatDate } from '../lib/format';

const AuditLogs = () => {
  const [filters, setFilters] = useState({ action: '', entityType: '', start: '', end: '' });
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();
    setLoading(true);
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    const data = await apiRequest(`/api/audit?${query.toString()}`, { auth: true });
    setLogs(data);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="Filter compliance events." />
      <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-4" onSubmit={handleSearch}>
        <input
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Action"
          value={filters.action}
          onChange={(event) => setFilters((prev) => ({ ...prev, action: event.target.value }))}
        />
        <input
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Entity"
          value={filters.entityType}
          onChange={(event) => setFilters((prev) => ({ ...prev, entityType: event.target.value }))}
        />
        <input
          type="date"
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          value={filters.start}
          onChange={(event) => setFilters((prev) => ({ ...prev, start: event.target.value }))}
        />
        <input
          type="date"
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          value={filters.end}
          onChange={(event) => setFilters((prev) => ({ ...prev, end: event.target.value }))}
        />
        <button
          type="submit"
          className="sm:col-span-4 w-full rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Search logs
        </button>
      </form>

      {loading ? (
        <Skeleton lines={4} />
      ) : logs.length > 0 ? (
        <DataTable
          headers={['Actor', 'Action', 'Entity', 'Time']}
          rows={logs.map((log) => [
            log.actorUserId?.name || '—',
            log.action,
            log.entityType,
            formatDate(log.timestamp)
          ])}
        />
      ) : (
        <p className="text-sm text-slate-500">Run a search to view logs.</p>
      )}
    </div>
  );
};

export default AuditLogs;
