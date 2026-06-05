import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { formatDate, formatNumber } from '../lib/format';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getGlobalFilters } from '../lib/filters';
import { useAuth } from '../context/AuthContext';

const Compliance = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ shipmentId: '', batchLotId: '', temperatureC: '', humidity: '' });
  const [filters, setFilters] = useState({
    shipmentId: '',
    batchLotId: '',
    start: '',
    end: ''
  });
  const [summary, setSummary] = useState(null);
  const [metric, setMetric] = useState('temperatureC');
  const [loading, setLoading] = useState(true);

  const buildQuery = (params) => {
    const query = new URLSearchParams();
    if (params.shipmentId) query.set('shipmentId', params.shipmentId.trim());
    if (params.batchLotId) query.set('batchLotId', params.batchLotId.trim());
    if (params.start) query.set('start', params.start);
    if (params.end) query.set('end', params.end);
    const queryString = query.toString();
    return queryString ? `?${queryString}` : '';
  };

  const loadLogs = async (nextFilters = filters) => {
    const data = await apiRequest(`/api/compliance/logs${buildQuery(nextFilters)}`, { auth: true });
    setLogs(data);
    setLoading(false);
  };

  const loadSummary = async (nextFilters = filters) => {
    const data = await apiRequest(`/api/compliance/summary${buildQuery(nextFilters)}`, { auth: true });
    setSummary(data);
  };

  useEffect(() => {
    loadLogs();
    loadSummary();
  }, []);

  useEffect(() => {
    const updateFilters = () => {
      const global = getGlobalFilters(user?.id);
      const next = {
        ...filters,
        start: global.start || '',
        end: global.end || ''
      };
      setFilters(next);
      loadLogs(next);
      loadSummary(next);
    };
    window.addEventListener('globalFiltersUpdated', updateFilters);
    return () => window.removeEventListener('globalFiltersUpdated', updateFilters);
  }, [filters]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await apiRequest('/api/compliance/logs', {
      method: 'POST',
      auth: true,
      body: {
        shipmentId: form.shipmentId || undefined,
        batchLotId: form.batchLotId || undefined,
        temperatureC: Number(form.temperatureC),
        humidity: form.humidity ? Number(form.humidity) : undefined
      }
    });
    setForm({ shipmentId: '', batchLotId: '', temperatureC: '', humidity: '' });
    loadLogs();
    loadSummary();
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilterSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    await Promise.all([loadLogs(filters), loadSummary(filters)]);
  };

  const handleFilterReset = async () => {
    const nextFilters = { shipmentId: '', batchLotId: '', start: '', end: '' };
    setFilters(nextFilters);
    setLoading(true);
    await Promise.all([loadLogs(nextFilters), loadSummary(nextFilters)]);
  };

  const chartData = useMemo(() => logs.slice(0, 20).reverse(), [logs]);
  const isTempAlert = (value) => value !== null && value !== undefined && (value < 15 || value > 25);
  const isHumidityAlert = (value) => value !== null && value !== undefined && (value < 35 || value > 70);

  return (
    <div className="space-y-6">
      <PageHeader title="Compliance Logs" subtitle="Monitor cold-chain conditions and audit readiness." />

      {summary && (
        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Total logs" value={formatNumber(summary.totalLogs)} />
          <StatCard
            label="Avg temp"
            value={summary.avgTemp === null ? '—' : `${summary.avgTemp.toFixed(1)} C`}
          />
          <StatCard
            label="Avg humidity"
            value={summary.avgHumidity === null ? '—' : `${summary.avgHumidity.toFixed(0)}%`}
          />
          <StatCard label="Out of range" value={formatNumber(summary.outOfRange)} hint="<15 C or >25 C" />
        </div>
      )}

      <form
        className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2"
        onSubmit={handleFilterSubmit}
      >
        <input
          name="shipmentId"
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Filter by shipment ID"
          value={filters.shipmentId}
          onChange={handleFilterChange}
        />
        <input
          name="batchLotId"
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Filter by batch ID"
          value={filters.batchLotId}
          onChange={handleFilterChange}
        />
        <input
          name="start"
          type="date"
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          value={filters.start}
          onChange={handleFilterChange}
        />
        <input
          name="end"
          type="date"
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          value={filters.end}
          onChange={handleFilterChange}
        />
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button
            type="submit"
            className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Apply filters
          </button>
          <button
            type="button"
            className="rounded-xl border border-tealbrand-200 px-4 py-2 text-sm font-semibold text-tealbrand-700"
            onClick={handleFilterReset}
          >
            Reset filters
          </button>
        </div>
      </form>

      <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2" onSubmit={handleSubmit}>
        <input
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Shipment ID (optional)"
          value={form.shipmentId}
          onChange={(event) => setForm((prev) => ({ ...prev, shipmentId: event.target.value }))}
        />
        <input
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Batch ID (optional)"
          value={form.batchLotId}
          onChange={(event) => setForm((prev) => ({ ...prev, batchLotId: event.target.value }))}
        />
        <input
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Temperature C"
          value={form.temperatureC}
          onChange={(event) => setForm((prev) => ({ ...prev, temperatureC: event.target.value }))}
          required
        />
        <input
          className="rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
          placeholder="Humidity %"
          value={form.humidity}
          onChange={(event) => setForm((prev) => ({ ...prev, humidity: event.target.value }))}
        />
        <button
          type="submit"
          className="sm:col-span-2 rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Log reading
        </button>
      </form>

      {logs.length === 0 && !loading ? (
        <EmptyState title="No compliance logs" description="Log a reading to see charts." />
      ) : (
        <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Recent readings</p>
              <p className="text-xs text-slate-500">Latest 20 logged readings.</p>
            </div>
            <select
              className="rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
              value={metric}
              onChange={(event) => setMetric(event.target.value)}
            >
              <option value="temperatureC">Temperature (C)</option>
              <option value="humidity">Humidity (%)</option>
            </select>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="recordedAt" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey={metric} stroke="#008080" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <DataTable
          headers={['Recorded', 'Shipment', 'Batch', 'Temp', 'Humidity']}
          rows={logs.map((log) => [
            formatDate(log.recordedAt),
            log.shipmentId?._id?.slice(-6) || '—',
            log.batchLotId?._id?.slice(-6) || '—',
            <span
              key={`temp-${log._id}`}
              className={isTempAlert(log.temperatureC) ? 'text-red-600 font-semibold' : 'text-slate-700'}
            >
              {`${log.temperatureC} C`}
            </span>,
            log.humidity !== null && log.humidity !== undefined ? (
              <span
                key={`hum-${log._id}`}
                className={isHumidityAlert(log.humidity) ? 'text-red-600 font-semibold' : 'text-slate-700'}
              >
                {`${log.humidity}%`}
              </span>
            ) : (
              '—'
            )
          ])}
        />
      )}
    </div>
  );
};

export default Compliance;
