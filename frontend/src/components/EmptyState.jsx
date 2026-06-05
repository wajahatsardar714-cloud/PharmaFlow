const EmptyState = ({ title, description }) => (
  <div className="rounded-2xl border border-dashed border-tealbrand-200 bg-white/80 p-6 text-center">
    <p className="text-sm font-semibold text-slate-800">{title}</p>
    {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
  </div>
);

export default EmptyState;
