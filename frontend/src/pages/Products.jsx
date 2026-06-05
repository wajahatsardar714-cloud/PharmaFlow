import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { formatDate } from '../lib/format';

const Products = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    dosageForm: '',
    strength: '',
    activeIngredient: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/products', { auth: true });
      setItems(data);
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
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
      await apiRequest('/api/products', {
        method: 'POST',
        auth: true,
        body: form
      });
      setForm({ name: '', description: '', dosageForm: '', strength: '', activeIngredient: '' });
      loadProducts();
    } catch (err) {
      setError(err.message || 'Unable to create product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Products" subtitle="Register products for your organization." />

      <form className="grid gap-4 rounded-2xl border border-tealbrand-100 bg-white/80 p-6 sm:grid-cols-2" onSubmit={handleSubmit}>
        {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Name</label>
          <input
            name="name"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Dosage Form</label>
          <input
            name="dosageForm"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.dosageForm}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Strength</label>
          <input
            name="strength"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.strength}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Active Ingredient</label>
          <input
            name="activeIngredient"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.activeIngredient}
            onChange={handleChange}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Description</label>
          <textarea
            name="description"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            rows="3"
            value={form.description}
            onChange={handleChange}
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {saving ? 'Saving...' : 'Create product'}
          </button>
        </div>
      </form>

      {loading ? (
        <Skeleton lines={4} />
      ) : items.length === 0 ? (
        <EmptyState title="No products yet" description="Create your first product to get started." />
      ) : (
        <DataTable
          headers={['Name', 'Form', 'Strength', 'Active ingredient', 'Created']}
          rows={items.map((item) => [
            item.name,
            item.dosageForm || '—',
            item.strength || '—',
            item.activeIngredient || '—',
            formatDate(item.createdAt)
          ])}
        />
      )}
    </div>
  );
};

export default Products;
