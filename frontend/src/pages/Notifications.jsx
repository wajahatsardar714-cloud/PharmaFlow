import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../lib/format';
import { getGlobalFilters, isWithinDateRange } from '../lib/filters';
import { useAuth } from '../context/AuthContext';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilters, setGlobalFiltersState] = useState(getGlobalFilters(user?.id));

  useEffect(() => {
    const updateFilters = () => setGlobalFiltersState(getGlobalFilters(user?.id));
    window.addEventListener('globalFiltersUpdated', updateFilters);
    return () => window.removeEventListener('globalFiltersUpdated', updateFilters);
  }, [user?.id]);

  const getAlertTone = (item) => {
    const alertDate = item.alertDate ? new Date(item.alertDate) : null;
    if (alertDate && !Number.isNaN(alertDate.getTime())) {
      const diffDays = Math.ceil((alertDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 30) return 'critical';
      if (diffDays <= 90) return 'warning';
    }
    return item.severity === 'WARN' ? 'warning' : 'info';
  };

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await apiRequest('/api/notifications', { auth: true });
        setNotifications(data);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const filteredNotifications = useMemo(() =>
    notifications.filter((item) => isWithinDateRange(item.createdAt, globalFilters)),
  [notifications, globalFilters]);

  return (
    <div className="space-y-6">
      <PageHeader title="Expiry Alerts" subtitle="Near-expiry batches for your org." />
      {loading ? (
        <Skeleton lines={4} />
      ) : filteredNotifications.length === 0 ? (
        <EmptyState title="No alerts" description="All batches are within safe expiry windows." />
      ) : (
        <div className="grid gap-4">
          {filteredNotifications.map((item) => {
            const tone = getAlertTone(item);
            const toneStyles =
              tone === 'critical'
                ? 'border-red-200 bg-red-50'
                : tone === 'warning'
                  ? 'border-amber-200 bg-amber-50'
                  : 'border-tealbrand-100 bg-white/80';
            return (
              <div key={item._id} className={`rounded-2xl border p-5 ${toneStyles}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{item.message}</p>
                  {tone !== 'info' && (
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      tone === 'critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {tone === 'critical' ? 'Urgent' : 'Near expiry'}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span>Alerted on {formatDate(item.createdAt)}</span>
                  {item.alertDate && <span>Alert date {formatDate(item.alertDate)}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
