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

const ShipmentsIncoming = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [globalFilters, setGlobalFiltersState] = useState(getGlobalFilters(user?.id));

  useEffect(() => {
    const updateFilters = () => setGlobalFiltersState(getGlobalFilters(user?.id));
    window.addEventListener('globalFiltersUpdated', updateFilters);
    return () => window.removeEventListener('globalFiltersUpdated', updateFilters);
  }, [user?.id]);

  const loadShipments = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/shipments', { auth: true });
      setShipments(data.filter((shipment) => shipment.toOrgId?._id === user?.orgId));
    } catch (err) {
      setError(err.message || 'Unable to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipments();
  }, []);

  const handleReceive = async (id) => {
    try {
      await apiRequest(`/api/shipments/${id}/receive`, { method: 'POST', auth: true });
      loadShipments();
    } catch (err) {
      setError(err.message || 'Unable to receive shipment.');
    }
  };

  const filteredShipments = useMemo(() =>
    shipments.filter((shipment) => {
      if (!isWithinDateRange(shipment.createdAt, globalFilters)) return false;
      if (globalFilters.status !== 'All' && shipment.status !== globalFilters.status) return false;
      return true;
    }), [shipments, globalFilters]);

  const rows = filteredShipments.map((shipment) => [
    shipment._id.slice(-6),
    shipment.fromOrgId?.name || '—',
    formatNumber(shipment.items?.reduce((sum, item) => sum + item.quantity, 0)),
    <StatusPill key={shipment._id} value={shipment.status} />,
    formatDate(shipment.createdAt),
    shipment.status !== 'RECEIVED' ? (
      <button
        key={`receive-${shipment._id}`}
        className="rounded-lg border border-tealbrand-200 px-3 py-1 text-xs font-semibold text-tealbrand-700"
        onClick={() => handleReceive(shipment._id)}
      >
        Receive
      </button>
    ) : (
      'Received'
    )
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Incoming Shipments" subtitle="Accept deliveries into your inventory." />
      {error && <p className="text-sm text-red-600">{error}</p>}

      {loading ? (
        <Skeleton lines={4} />
      ) : filteredShipments.length === 0 ? (
        <EmptyState title="No incoming shipments" description="Incoming shipments will appear here." />
      ) : (
        <DataTable
          headers={['Shipment', 'Origin', 'Qty', 'Status', 'Created', 'Action']}
          rows={rows}
        />
      )}
    </div>
  );
};

export default ShipmentsIncoming;
