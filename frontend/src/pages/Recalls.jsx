import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import StatusPill from '../components/StatusPill';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { formatDate } from '../lib/format';

const Recalls = () => {
  const [recalls, setRecalls] = useState([]);
  const [batches, setBatches] = useState([]);
  const [impact, setImpact] = useState(null);
  const [form, setForm] = useState({ batchLotId: '', reason: '', scope: 'ALL' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadRecalls = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/recalls', { auth: true });
      setRecalls(data);
    } finally {
      setLoading(false);
    }
  };

  const loadBatches = async () => {
    const data = await apiRequest('/api/batches', { auth: true });
    setBatches(data);
  };

  useEffect(() => {
    loadRecalls();
    loadBatches();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/api/recalls', {
        method: 'POST',
        auth: true,
        body: form
      });
      setForm({ batchLotId: '', reason: '', scope: 'ALL' });
      loadRecalls();
    } catch (err) {
      setError(err.message || 'Unable to create recall.');
    } finally {
      setSaving(false);
    }
  };

  const loadImpact = async (recallId) => {
    const data = await apiRequest(`/api/recalls/${recallId}/impact`, { auth: true });
    setImpact(data);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Recalls" subtitle="Initiate and monitor product recalls." />

      <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2" onSubmit={handleSubmit}>
        {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Batch</label>
          <select
            name="batchLotId"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
            value={form.batchLotId}
            onChange={(event) => setForm((prev) => ({ ...prev, batchLotId: event.target.value }))}
            required
          >
            <option value="">Select batch</option>
            {batches.map((batch) => (
              <option key={batch._id} value={batch._id}>
                {batch.lotNumber}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Scope</label>
          <select
            name="scope"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
            value={form.scope}
            onChange={(event) => setForm((prev) => ({ ...prev, scope: event.target.value }))}
          >
            <option value="ALL">ALL</option>
            <option value="REGION">REGION</option>
            <option value="ORGS">ORGS</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Reason</label>
          <textarea
            name="reason"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            rows="3"
            value={form.reason}
            onChange={(event) => setForm((prev) => ({ ...prev, reason: event.target.value }))}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {saving ? 'Initiating...' : 'Initiate recall'}
          </button>
        </div>
      </form>

      {loading ? (
        <Skeleton lines={4} />
      ) : recalls.length === 0 ? (
        <EmptyState title="No recalls" description="Recalls will be listed here." />
      ) : (
        <>
          <DataTable
            headers={['Batch', 'Status', 'Scope', 'Created', 'Impact']}
            rows={recalls.map((recall) => [
              recall.batchLotId?.lotNumber || '—',
              <StatusPill key={recall._id} value={recall.status} />,
              recall.scope,
              formatDate(recall.createdAt),
              <button
                key={`impact-${recall._id}`}
                className="rounded-lg border border-tealbrand-200 px-3 py-1 text-xs font-semibold text-tealbrand-700"
                onClick={() => loadImpact(recall._id)}
              >
                View
              </button>
            ])}
          />
          {impact && (
            <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-5">
              <p className="text-sm font-semibold text-slate-900">Impact summary</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {impact.impacted.map((entry, index) => (
                  <li key={index}>
                    {entry.orgName} ({entry.region}): {entry.quantityOnHand} units
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Recalls;
