const DEFAULT_FILTERS = {
  start: '',
  end: '',
  status: 'All'
};

const getStorageKey = (userId) => `pst_filters_${userId || 'anonymous'}`;

export const getGlobalFilters = (userId) => {
  try {
    const stored = localStorage.getItem(getStorageKey(userId));
    if (!stored) return { ...DEFAULT_FILTERS };
    const parsed = JSON.parse(stored);
    return { ...DEFAULT_FILTERS, ...parsed };
  } catch (error) {
    return { ...DEFAULT_FILTERS };
  }
};

export const setGlobalFilters = (userId, filters) => {
  const payload = { ...DEFAULT_FILTERS, ...filters };
  localStorage.setItem(getStorageKey(userId), JSON.stringify(payload));
  return payload;
};

export const clearGlobalFilters = (userId) => {
  localStorage.removeItem(getStorageKey(userId));
  return { ...DEFAULT_FILTERS };
};

export const isWithinDateRange = (value, filters) => {
  if (!value) return true;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return true;
  if (filters.start) {
    const start = new Date(filters.start);
    if (!Number.isNaN(start.getTime()) && date < start) return false;
  }
  if (filters.end) {
    const end = new Date(filters.end);
    if (!Number.isNaN(end.getTime())) {
      const endOfDay = new Date(end);
      endOfDay.setHours(23, 59, 59, 999);
      if (date > endOfDay) return false;
    }
  }
  return true;
};

export const notifyGlobalFiltersUpdated = () => {
  window.dispatchEvent(new Event('globalFiltersUpdated'));
};

export { DEFAULT_FILTERS };
