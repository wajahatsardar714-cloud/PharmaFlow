export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

export const formatNumber = (value) => {
  if (value === null || value === undefined) return '—';
  return Number(value).toLocaleString();
};
