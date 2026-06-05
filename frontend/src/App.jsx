import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layout/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import DashboardHome from './pages/DashboardHome';
import Profile from './pages/Profile';
import Products from './pages/Products';
import Batches from './pages/Batches';
import ShipmentsOutgoing from './pages/ShipmentsOutgoing';
import ShipmentsIncoming from './pages/ShipmentsIncoming';
import Inventory from './pages/Inventory';
import Verify from './pages/Verify';
import Recalls from './pages/Recalls';
import AuditLogs from './pages/AuditLogs';
import Analytics from './pages/Analytics';
import Traceability from './pages/Traceability';
import Compliance from './pages/Compliance';
import Notifications from './pages/Notifications';
import UserAccess from './pages/UserAccess';

const IndexRedirect = () => {
  const { token } = useAuth();
  return <Navigate to={token ? '/app' : '/login'} replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<IndexRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="profile" element={<Profile />} />
        <Route
          path="products"
          element={
            <ProtectedRoute roles={['Manufacturer', 'Regulator/Admin']}>
              <Products />
            </ProtectedRoute>
          }
        />
        <Route
          path="batches"
          element={
            <ProtectedRoute roles={['Manufacturer', 'Regulator/Admin']}>
              <Batches />
            </ProtectedRoute>
          }
        />
        <Route
          path="shipments/outgoing"
          element={
            <ProtectedRoute roles={['Manufacturer', 'Distributor']}>
              <ShipmentsOutgoing />
            </ProtectedRoute>
          }
        />
        <Route
          path="shipments/incoming"
          element={
            <ProtectedRoute roles={['Distributor', 'Wholesaler/Pharmacy']}>
              <ShipmentsIncoming />
            </ProtectedRoute>
          }
        />
        <Route path="inventory" element={<Inventory />} />
        <Route path="verify" element={<Verify />} />
        <Route
          path="recalls"
          element={
            <ProtectedRoute roles={['Regulator/Admin']}>
              <Recalls />
            </ProtectedRoute>
          }
        />
        <Route
          path="audit"
          element={
            <ProtectedRoute roles={['Regulator/Admin']}>
              <AuditLogs />
            </ProtectedRoute>
          }
        />
        <Route
          path="analytics"
          element={
            <ProtectedRoute roles={['Regulator/Admin']}>
              <Analytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute roles={['Regulator/Admin']}>
              <UserAccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="trace"
          element={
            <ProtectedRoute roles={['Regulator/Admin', 'Manufacturer', 'Distributor', 'Wholesaler/Pharmacy']}>
              <Traceability />
            </ProtectedRoute>
          }
        />
        <Route path="compliance" element={<Compliance />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
