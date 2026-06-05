import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import StatusPill from '../components/StatusPill';
import { formatDate, formatNumber } from '../lib/format';
import Pagination from '../components/Pagination';
import { paginate } from '../lib/pagination';

const Batches = () => {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ status: '', expiry: '' });
  const [form, setForm] = useState({
    productId: '',
    lotNumber: '',
    serialPrefix: '',
    serialScheme: '',
    mfgDate: '',
    expDate: '',
    quantityProduced: ''
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadBatches = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (filters.status) query.set('status', filters.status);
      if (filters.expiry) query.set('expiry', filters.expiry);
      const data = await apiRequest(`/api/batches?${query.toString()}`, { auth: true });
      setItems(data);
    } catch (err) {
      setError(err.message || 'Unable to load batches.');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const data = await apiRequest('/api/products', { auth: true });
      setProducts(data);
    } catch (err) {
      setProducts([]);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    loadBatches();
  }, [filters]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/api/batches', {
        method: 'POST',
        auth: true,
        body: {
          ...form,
          quantityProduced: Number(form.quantityProduced)
        }
      });
      setForm({
        productId: '',
        lotNumber: '',
        serialPrefix: '',
        serialScheme: '',
        mfgDate: '',
        expDate: '',
        quantityProduced: ''
      });
      loadBatches();
    } catch (err) {
      setError(err.message || 'Unable to create batch.');
    } finally {
      setSaving(false);
    }
  };

  const paged = paginate(items, page, 6);

  return (
    <div className="space-y-6">
      <PageHeader title="Batches" subtitle="Create and monitor production lots." />

      <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2" onSubmit={handleSubmit}>
        {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Product</label>
          <select
            name="productId"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
            value={form.productId}
            onChange={handleChange}
            required
          >
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Lot number</label>
          <input
            name="lotNumber"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.lotNumber}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Manufacture date</label>
          <input
            type="date"
            name="mfgDate"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.mfgDate}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Expiry date</label>
          <input
            type="date"
            name="expDate"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.expDate}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Quantity</label>
          <input
            type="number"
            name="quantityProduced"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.quantityProduced}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Serial prefix</label>
          <input
            name="serialPrefix"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.serialPrefix}
            onChange={handleChange}
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {saving ? 'Saving...' : 'Create batch'}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-3">
        <select
          className="rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
          value={filters.status}
          onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="RECALLED">RECALLED</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>
        <select
          className="rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
          value={filters.expiry}
          onChange={(event) => setFilters((prev) => ({ ...prev, expiry: event.target.value }))}
        >
          <option value="">All expiry</option>
          <option value="soon">Expiring soon</option>
        </select>
      </div>

      {loading ? (
        <Skeleton lines={4} />
      ) : items.length === 0 ? (
        <EmptyState title="No batches" description="Create a batch to see it listed here." />
      ) : (
        <>
          <DataTable
            headers={['Lot', 'Product', 'Quantity', 'Expiry', 'Status']}
            rows={paged.items.map((batch) => [
              batch.lotNumber,
              batch.productId?.name || '—',
              formatNumber(batch.quantityProduced),
              formatDate(batch.expDate),
              <StatusPill key={batch._id} value={batch.status} />
            ])}
          />
          <Pagination
            page={paged.currentPage}
            totalPages={paged.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default Batches;
