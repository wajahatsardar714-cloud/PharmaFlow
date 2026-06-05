import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import StatusPill from '../components/StatusPill';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { formatDate, formatNumber } from '../lib/format';
import { getGlobalFilters, isWithinDateRange } from '../lib/filters';

const Inventory = () => {
  const { user } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dispense, setDispense] = useState({ batchLotId: '', quantity: '' });
  const [globalFilters, setGlobalFiltersState] = useState(getGlobalFilters(user?.id));

  useEffect(() => {
    const updateFilters = () => setGlobalFiltersState(getGlobalFilters(user?.id));
    window.addEventListener('globalFiltersUpdated', updateFilters);
    return () => window.removeEventListener('globalFiltersUpdated', updateFilters);
  }, [user?.id]);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/inventory', { auth: true });
      setInventory(data);
    } catch (err) {
      setError(err.message || 'Unable to load inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleDispense = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await apiRequest('/api/inventory/dispense', {
        method: 'POST',
        auth: true,
        body: { batchLotId: dispense.batchLotId, quantity: Number(dispense.quantity) }
      });
      setDispense({ batchLotId: '', quantity: '' });
      loadInventory();
    } catch (err) {
      setError(err.message || 'Unable to dispense.');
    }
  };

  const getExpiryInfo = (expDateValue) => {
    if (!expDateValue) return { label: '—', status: 'ACTIVE', isNear: false, isExpired: false };
    const expDate = new Date(expDateValue);
    if (Number.isNaN(expDate.getTime())) return { label: '—', status: 'ACTIVE', isNear: false, isExpired: false };
    const diffDays = Math.ceil((expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    const isExpired = diffDays < 0;
    const isNear = diffDays >= 0 && diffDays <= 90;
    const status = isExpired ? 'EXPIRED' : isNear ? 'EXPIRING_SOON' : 'ACTIVE';
    return { label: formatDate(expDateValue), status, isNear, isExpired };
  };

  const filteredInventory = inventory.filter((item) => isWithinDateRange(item.updatedAt, globalFilters));

  const rows = filteredInventory.map((item) => {
    const expiryInfo = getExpiryInfo(item.batchLotId?.expDate);
    const expiryClass = expiryInfo.isExpired
      ? 'text-red-600 font-semibold'
      : expiryInfo.isNear
        ? 'text-amber-700 font-semibold'
        : 'text-slate-700';
    return [
      item.batchLotId?.lotNumber || '—',
      formatNumber(item.quantityOnHand),
      formatNumber(item.reserved),
      <span key={`exp-${item._id}`} className={expiryClass}>
        {expiryInfo.label}
      </span>,
      <StatusPill key={`status-${item._id}`} value={expiryInfo.status} />,
      formatDate(item.updatedAt)
    ];
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" subtitle="Live stock levels by batch." />
      {error && <p className="text-sm text-red-600">{error}</p>}

      {user?.role === 'Wholesaler/Pharmacy' && (
        <form
          className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-3"
          onSubmit={handleDispense}
        >
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Batch</label>
            <select
              className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
              value={dispense.batchLotId}
              onChange={(event) => setDispense((prev) => ({ ...prev, batchLotId: event.target.value }))}
              required
            >
              <option value="">Select batch</option>
              {inventory.map((item) => (
                <option key={item.batchLotId?._id} value={item.batchLotId?._id}>
                  {item.batchLotId?.lotNumber}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Quantity</label>
            <input
              type="number"
              className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
              value={dispense.quantity}
              onChange={(event) => setDispense((prev) => ({ ...prev, quantity: event.target.value }))}
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Dispense
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Skeleton lines={4} />
      ) : filteredInventory.length === 0 ? (
        <EmptyState title="No inventory" description="Inventory will appear after shipments are received." />
      ) : (
        <DataTable headers={['Batch', 'On hand', 'Reserved', 'Expiry', 'Status', 'Updated']} rows={rows} />
      )}
    </div>
  );
};

export default Inventory;
