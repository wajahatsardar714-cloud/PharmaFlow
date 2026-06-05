const statusStyles = {
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  EXPIRED: 'bg-amber-100 text-amber-700',
  EXPIRING_SOON: 'bg-amber-100 text-amber-700',
  RECALLED: 'bg-red-100 text-red-700',
  CREATED: 'bg-slate-100 text-slate-700',
  IN_TRANSIT: 'bg-sky-100 text-sky-700',
  RECEIVED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
  INITIATED: 'bg-amber-100 text-amber-700',
  CLOSED: 'bg-slate-100 text-slate-600',
  RESTRICTED: 'bg-rose-100 text-rose-700'
};

const StatusPill = ({ value }) => (
  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[value] || 'bg-slate-100 text-slate-600'}`}>
    {value}
  </span>
);

export default StatusPill;
