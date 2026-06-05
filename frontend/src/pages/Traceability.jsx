import { useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import StatusPill from '../components/StatusPill';
import { formatDate } from '../lib/format';

const Traceability = () => {
  const [batchId, setBatchId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/api/batches/${batchId}/trace`, { auth: true });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Trace failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Traceability" subtitle="Track chain-of-custody by batch." />
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSearch}>
        <input
          className="flex-1 rounded-xl border border-tealbrand-100 px-4 py-3 text-sm"
          placeholder="Enter batch ID"
          value={batchId}
          onChange={(event) => setBatchId(event.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-tealbrand-600 px-4 py-3 text-sm font-semibold text-white"
        >
          {loading ? 'Tracing...' : 'Trace'}
        </button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}

      {result && (
        <div className="grid gap-4">
          <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-5">
            <p className="text-sm font-semibold text-slate-900">Batch {result.batch?.lotNumber}</p>
            <p className="mt-2 text-sm text-slate-600">Product: {result.batch?.productId?.name}</p>
            <StatusPill value={result.batch?.status} />
          </div>
          <div className="space-y-3">
            {result.transfers?.map((event) => (
              <div key={event._id} className="rounded-2xl border border-tealbrand-100 bg-white/80 p-5">
                <p className="text-sm font-semibold text-slate-900">Transfer {event.quantity} units</p>
                <p className="mt-2 text-xs text-slate-500">
                  From {event.fromOrgId?.name || 'N/A'} to {event.toOrgId?.name || 'N/A'} on {formatDate(event.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Traceability;
