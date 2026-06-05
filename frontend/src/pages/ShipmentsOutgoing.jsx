import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import StatusPill from '../components/StatusPill';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { formatDate, formatNumber } from '../lib/format';
import { getGlobalFilters, isWithinDateRange } from '../lib/filters';

const ShipmentsOutgoing = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [form, setForm] = useState({ toOrgId: '', batchLotId: '', quantity: '' });
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [globalFilters, setGlobalFiltersState] = useState(getGlobalFilters(user?.id));

  useEffect(() => {
    const updateFilters = () => setGlobalFiltersState(getGlobalFilters(user?.id));
    window.addEventListener('globalFiltersUpdated', updateFilters);
    return () => window.removeEventListener('globalFiltersUpdated', updateFilters);
  }, [user?.id]);

  const destinationType = useMemo(() => {
    if (user?.role === 'Manufacturer') return 'Distributor';
    if (user?.role === 'Distributor') return 'Wholesaler/Pharmacy';
    return '';
  }, [user]);

  const loadShipments = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/shipments', { auth: true });
      setShipments(data.filter((shipment) => shipment.fromOrgId?._id === user?.orgId));
    } catch (err) {
      setError(err.message || 'Unable to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  const loadOrgs = async () => {
    if (!destinationType) return;
    const data = await apiRequest(`/api/organizations?type=${encodeURIComponent(destinationType)}`, { auth: true });
    setOrgs(data);
  };

  const loadBatches = async () => {
    const data = await apiRequest('/api/batches', { auth: true });
    setBatches(data);
  };

  useEffect(() => {
    loadShipments();
    loadOrgs();
    loadBatches();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/api/shipments', {
        method: 'POST',
        auth: true,
        body: {
          toOrgId: form.toOrgId,
          items: [{ batchLotId: form.batchLotId, quantity: Number(form.quantity) }]
        }
      });
      setForm({ toOrgId: '', batchLotId: '', quantity: '' });
      loadShipments();
    } catch (err) {
      setError(err.message || 'Unable to create shipment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Outgoing Shipments" subtitle="Prepare shipments to downstream partners." />

      <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-3" onSubmit={handleSubmit}>
        {error && <p className="sm:col-span-3 text-sm text-red-600">{error}</p>}
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Destination</label>
          <select
            name="toOrgId"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
            value={form.toOrgId}
            onChange={handleChange}
            required
          >
            <option value="">Select org</option>
            {orgs.map((org) => (
              <option key={org._id} value={org._id}>
                {org.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Batch lot</label>
          <select
            name="batchLotId"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
            value={form.batchLotId}
            onChange={handleChange}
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
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Quantity</label>
          <input
            name="quantity"
            type="number"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.quantity}
            onChange={handleChange}
            required
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {saving ? 'Creating...' : 'Create shipment'}
          </button>
        </div>
      </form>

      {loading ? (
        <Skeleton lines={4} />
      ) : shipments.length === 0 ? (
        <EmptyState title="No outgoing shipments" description="Create your first shipment above." />
      ) : (
        <DataTable
          headers={['Shipment', 'Destination', 'Items', 'Status', 'Created']}
          rows={shipments
            .filter((shipment) => {
              if (!isWithinDateRange(shipment.createdAt, globalFilters)) return false;
              if (globalFilters.status !== 'All' && shipment.status !== globalFilters.status) return false;
              return true;
            })
            .map((shipment) => [
            shipment._id.slice(-6),
            shipment.toOrgId?.name || '—',
            formatNumber(shipment.items?.reduce((sum, item) => sum + item.quantity, 0)),
            <StatusPill key={shipment._id} value={shipment.status} />,
            formatDate(shipment.createdAt)
          ])}
        />
      )}
    </div>
  );
};

export default ShipmentsOutgoing;
