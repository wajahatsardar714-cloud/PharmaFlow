const StatCard = ({ label, value, hint }) => (
  <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-5 shadow-sm">
    <p className="text-xs uppercase tracking-[0.2em] text-tealbrand-600">{label}</p>
    <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
    {hint && <p className="mt-2 text-xs text-slate-500">{hint}</p>}
  </div>
);

export default StatCard;
