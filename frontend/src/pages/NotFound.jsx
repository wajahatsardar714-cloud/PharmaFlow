import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="page-shell">
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-4xl font-semibold text-slate-900">Page not found</h1>
      <p className="text-muted mt-2">The page you requested does not exist yet.</p>
      <Link
        className="mt-6 rounded-xl bg-tealbrand-600 px-4 py-2 text-sm font-semibold text-white"
        to="/login"
      >
        Go to login
      </Link>
    </div>
  </div>
);

export default NotFound;
