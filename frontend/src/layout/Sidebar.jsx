import { NavLink } from 'react-router-dom';
import { useState } from 'react';

const navItems = {
  common: [
    { label: 'Dashboard', to: '/app' }
  ],
  Manufacturer: [
    { label: 'Products', to: '/app/products' },
    { label: 'Batches', to: '/app/batches' },
    { label: 'Outgoing Shipments', to: '/app/shipments/outgoing' },
    { label: 'Compliance Logs', to: '/app/compliance' }
  ],
  Distributor: [
    { label: 'Incoming Shipments', to: '/app/shipments/incoming' },
    { label: 'Outgoing Shipments', to: '/app/shipments/outgoing' },
    { label: 'Inventory', to: '/app/inventory' },
    { label: 'Compliance Logs', to: '/app/compliance' }
  ],
  'Wholesaler/Pharmacy': [
    { label: 'Incoming Shipments', to: '/app/shipments/incoming' },
    { label: 'Inventory', to: '/app/inventory' },
    { label: 'Verify Codes', to: '/app/verify' },
    { label: 'Notifications', to: '/app/notifications' }
  ],
  'Regulator/Admin': [
    { label: 'Traceability', to: '/app/trace' },
    { label: 'Recalls', to: '/app/recalls' },
    { label: 'Audit Logs', to: '/app/audit' },
    { label: 'Analytics', to: '/app/analytics' },
    { label: 'User Access', to: '/app/users' },
    { label: 'Compliance Logs', to: '/app/compliance' }
  ]
};

const Sidebar = ({ role }) => {
  const [open, setOpen] = useState(false);
  const links = [...navItems.common, ...(navItems[role] || [])];

  return (
    <aside className="relative">
      <button
        className="absolute left-4 top-5 z-30 rounded-full border border-tealbrand-200 bg-white px-3 py-1 text-xs font-semibold text-tealbrand-700 shadow sm:hidden"
        onClick={() => setOpen((prev) => !prev)}
        type="button"
      >
        Menu
      </button>
      <div
        className={`fixed inset-y-0 left-0 z-20 w-64 border-r border-tealbrand-100 bg-white px-5 py-6 transition sm:static sm:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'
        }`}
      >
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-tealbrand-600">
            Traceability
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">PharmaFlow</h1>
        </div>
        <nav className="flex flex-1 flex-col gap-2">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-tealbrand-100 text-tealbrand-800'
                    : 'text-slate-600 hover:bg-tealbrand-50'
                }`
              }
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 border-t border-tealbrand-100 pt-4">
          <NavLink
            to="/app/profile"
            className={({ isActive }) =>
              `rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-tealbrand-100 text-tealbrand-800'
                  : 'text-slate-600 hover:bg-tealbrand-50'
              }`
            }
            onClick={() => setOpen(false)}
          >
            Account Settings
          </NavLink>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
