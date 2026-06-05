import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import GlobalFilters from '../components/GlobalFilters';

const AppLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="flex min-h-screen">
        <Sidebar role={user?.role} />
        <div className="flex flex-1 flex-col">
          <Topbar user={user} onLogout={handleLogout} />
          <GlobalFilters />
          <main className="flex-1 bg-gradient-to-b from-white via-white to-tealbrand-50 px-5 py-6 sm:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
