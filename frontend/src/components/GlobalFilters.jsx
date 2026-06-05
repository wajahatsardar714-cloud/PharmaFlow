import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  clearGlobalFilters,
  DEFAULT_FILTERS,
  getGlobalFilters,
  notifyGlobalFiltersUpdated,
  setGlobalFilters
} from '../lib/filters';

const GlobalFilters = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(DEFAULT_FILTERS);

  useEffect(() => {
    setForm(getGlobalFilters(user?.id));
  }, [user?.id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleApply = () => {
    setGlobalFilters(user?.id, form);
    notifyGlobalFiltersUpdated();
  };

  const handleReset = () => {
    const next = clearGlobalFilters(user?.id);
    setForm(next);
    notifyGlobalFiltersUpdated();
  };

  return (
    <div className="border-b border-tealbrand-100 bg-white px-5 py-4 sm:px-8">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px]">
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Start date</label>
          <input
            name="start"
            type="date"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.start}
            onChange={handleChange}
          />
        </div>
        <div className="min-w-[200px]">
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">End date</label>
          <input
            name="end"
            type="date"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 px-3 py-2 text-sm"
            value={form.end}
            onChange={handleChange}
          />
        </div>
        <div className="min-w-[190px]">
          <label className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">Status</label>
          <select
            name="status"
            className="mt-2 w-full rounded-xl border border-tealbrand-100 bg-white px-3 py-2 text-sm"
            value={form.status}
            onChange={handleChange}
          >
            <option value="All">All</option>
            <option value="CREATED">Created</option>
            <option value="IN_TRANSIT">In transit</option>
            <option value="RECEIVED">Received</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
            onClick={handleApply}
          >
            Apply
          </button>
          <button
            type="button"
            className="rounded-xl border border-tealbrand-200 px-4 py-2 text-sm font-semibold text-tealbrand-700"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlobalFilters;
