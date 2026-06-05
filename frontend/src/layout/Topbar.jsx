const Topbar = ({ user, onLogout }) => {
  return (
    <header className="sticky top-0 z-10 border-b border-tealbrand-100 bg-white/90 px-5 py-4 backdrop-blur sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{user?.orgName || 'Regulatory View'}</p>
          <p className="text-lg font-semibold text-slate-900">{user?.role}</p>
        </div>
        <button
          onClick={onLogout}
          className="rounded-xl border border-tealbrand-200 px-4 py-2 text-sm font-semibold text-tealbrand-700 transition hover:bg-tealbrand-50"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;
