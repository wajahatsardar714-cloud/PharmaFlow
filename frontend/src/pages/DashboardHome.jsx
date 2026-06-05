import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import Skeleton from '../components/Skeleton';
import DataTable from '../components/DataTable';
import { formatDate, formatNumber } from '../lib/format';
import { getGlobalFilters, isWithinDateRange } from '../lib/filters';
import {
  AreaChart,
  Area,
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const DashboardHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [batches, setBatches] = useState([]);
  const [complianceLogs, setComplianceLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [globalFilters, setGlobalFiltersState] = useState(getGlobalFilters(user?.id));

  useEffect(() => {
    const updateFilters = () => setGlobalFiltersState(getGlobalFilters(user?.id));
    window.addEventListener('globalFiltersUpdated', updateFilters);
    return () => window.removeEventListener('globalFiltersUpdated', updateFilters);
  }, [user?.id]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [statsPayload, shipmentsPayload] = await Promise.all([
          apiRequest('/api/analytics/overview', { auth: true }),
          apiRequest('/api/shipments', { auth: true })
        ]);
        setStats(statsPayload);
        setShipments(shipmentsPayload);
      } catch (error) {
        setStats(null);
      }
    };

    const loadRoleData = async () => {
      try {
        const requests = [];
        if (user?.role === 'Manufacturer' || user?.role === 'Regulator/Admin') {
          requests.push(apiRequest('/api/batches', { auth: true }));
        } else {
          requests.push(Promise.resolve([]));
        }

        if (user?.role === 'Distributor' || user?.role === 'Wholesaler/Pharmacy' || user?.role === 'Regulator/Admin') {
          requests.push(apiRequest('/api/inventory', { auth: true }));
        } else {
          requests.push(Promise.resolve([]));
        }

        if (user?.role === 'Regulator/Admin' || user?.role === 'Distributor' || user?.role === 'Wholesaler/Pharmacy') {
          requests.push(apiRequest('/api/compliance/logs', { auth: true }));
        } else {
          requests.push(Promise.resolve([]));
        }

        if (user?.role === 'Wholesaler/Pharmacy') {
          requests.push(apiRequest('/api/notifications', { auth: true }));
        } else {
          requests.push(Promise.resolve([]));
        }

        if (user?.role === 'Regulator/Admin') {
          requests.push(apiRequest('/api/audit', { auth: true }));
          requests.push(apiRequest('/api/organizations', { auth: true }));
        } else {
          requests.push(Promise.resolve([]));
          requests.push(Promise.resolve([]));
        }

        const [batchesPayload, inventoryPayload, compliancePayload, notificationsPayload, auditPayload, orgPayload] =
          await Promise.all(requests);
        setBatches(batchesPayload || []);
        setInventory(inventoryPayload || []);
        setComplianceLogs(compliancePayload || []);
        setNotifications(notificationsPayload || []);
        setAuditLogs(auditPayload || []);
        setOrganizations(orgPayload || []);
      } catch (error) {
        setBatches([]);
        setInventory([]);
        setComplianceLogs([]);
        setNotifications([]);
        setAuditLogs([]);
        setOrganizations([]);
      }
    };

    const loadAll = async () => {
      setLoading(true);
      await Promise.all([loadStats(), loadRoleData()]);
      setLoading(false);
    };

    loadAll();
  }, [user?.role]);

  const filteredShipments = useMemo(() => {
    const status = globalFilters.status;
    return shipments.filter((shipment) => {
      if (!isWithinDateRange(shipment.createdAt, globalFilters)) return false;
      if (status && status !== 'All' && shipment.status !== status) return false;
      return true;
    });
  }, [shipments, globalFilters]);

  const filteredCompliance = useMemo(() =>
    complianceLogs.filter((log) => isWithinDateRange(log.recordedAt, globalFilters)),
  [complianceLogs, globalFilters]);

  const nearExpiryInventory = useMemo(() => {
    const now = Date.now();
    return inventory.filter((item) => {
      const expDate = new Date(item.batchLotId?.expDate || item.batchLotId?.expDate);
      if (Number.isNaN(expDate.getTime())) return false;
      const diff = Math.ceil((expDate.getTime() - now) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 90;
    });
  }, [inventory]);

  const productionTimeline = useMemo(() => {
    const counts = new Map();
    batches.forEach((batch) => {
      if (!batch.mfgDate) return;
      const date = new Date(batch.mfgDate);
      if (Number.isNaN(date.getTime())) return;
      const label = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([label, count]) => ({ label, count }));
  }, [batches]);

  const activeBatchRate = useMemo(() => {
    if (batches.length === 0) return '—';
    const activeCount = batches.filter((batch) => batch.status === 'ACTIVE').length;
    return `${Math.round((activeCount / batches.length) * 100)}%`;
  }, [batches]);

  const orgMap = useMemo(() => {
    const map = new Map();
    organizations.forEach((org) => map.set(org._id, org));
    return map;
  }, [organizations]);

  const riskByOrg = useMemo(() => {
    if (filteredCompliance.length === 0) return [];
    const tally = new Map();
    filteredCompliance.forEach((log) => {
      const key = log.orgId?._id || log.orgId;
      if (!key) return;
      const current = tally.get(key) || { total: 0, outOfRange: 0 };
      const tempAlert = log.temperatureC < 15 || log.temperatureC > 25;
      const humidityAlert = log.humidity !== null && log.humidity !== undefined && (log.humidity < 35 || log.humidity > 70);
      tally.set(key, {
        total: current.total + 1,
        outOfRange: current.outOfRange + (tempAlert || humidityAlert ? 1 : 0)
      });
    });
    return Array.from(tally.entries())
      .map(([orgId, values]) => ({
        orgId,
        orgName: orgMap.get(orgId)?.name || 'Unknown',
        risk: values.total === 0 ? 0 : Math.round((values.outOfRange / values.total) * 100),
        total: values.total
      }))
      .sort((a, b) => b.risk - a.risk)
      .slice(0, 5);
  }, [filteredCompliance, orgMap]);

  const anomalyTrend = useMemo(() => {
    const trend = new Map();
    filteredCompliance.forEach((log) => {
      const date = new Date(log.recordedAt);
      if (Number.isNaN(date.getTime())) return;
      const label = date.toISOString().slice(0, 10);
      const tempAlert = log.temperatureC < 15 || log.temperatureC > 25;
      const humidityAlert = log.humidity !== null && log.humidity !== undefined && (log.humidity < 35 || log.humidity > 70);
      const previous = trend.get(label) || 0;
      trend.set(label, previous + (tempAlert || humidityAlert ? 1 : 0));
    });
    return Array.from(trend.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7)
      .map(([label, count]) => ({ label, count }));
  }, [filteredCompliance]);

  const distributorRouteHealth = useMemo(() => {
    const now = Date.now();
    const outgoing = filteredShipments.filter((shipment) => shipment.fromOrgId?._id === user?.orgId);
    const inTransit = outgoing.filter((shipment) => shipment.status === 'IN_TRANSIT');
    const late = inTransit.filter((shipment) => (now - new Date(shipment.createdAt).getTime()) / (1000 * 60 * 60 * 24) > 3);
    return { total: outgoing.length, inTransit: inTransit.length, late: late.length };
  }, [filteredShipments, user?.orgId]);

  const volumeByRegion = useMemo(() => {
    const counts = new Map();
    filteredShipments.forEach((shipment) => {
      const orgId = shipment.toOrgId?._id;
      if (!orgId) return;
      const region = orgMap.get(orgId)?.region || 'Unknown';
      counts.set(region, (counts.get(region) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [filteredShipments, orgMap]);

  const pharmacyFastMoving = useMemo(() =>
    inventory
      .slice()
      .sort((a, b) => a.quantityOnHand - b.quantityOnHand)
      .slice(0, 5)
      .map((item) => ({
        lotNumber: item.batchLotId?.lotNumber,
        onHand: item.quantityOnHand
      })), [inventory]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${user?.name || 'team member'}.`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {loading ? (
          <div className="sm:col-span-3">
            <Skeleton lines={4} />
          </div>
        ) : (
          <>
            <StatCard label="Shipments" value={stats?.shipments ?? '—'} hint="Total visible" />
            <StatCard label="Inventory items" value={stats?.inventoryItems ?? '—'} hint="Tracked lots" />
            <StatCard label="Batches" value={stats?.batches ?? '—'} hint="Produced or monitored" />
          </>
        )}
      </div>

      {user?.role === 'Manufacturer' && (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
            <p className="text-sm font-semibold text-slate-900">Production timeline</p>
            <p className="mt-1 text-xs text-slate-500">Batches created over the last 6 months.</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer>
                <LineChart data={productionTimeline}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" fontSize={12} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#008080" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid gap-4">
            <StatCard label="Active batch rate" value={activeBatchRate} hint="Share of ACTIVE lots" />
            <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-5">
              <p className="text-sm font-semibold text-slate-900">Quick actions</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link className="rounded-xl bg-tealbrand-600 px-3 py-2 text-xs font-semibold text-white" to="/app/batches">
                  New batch
                </Link>
                <Link className="rounded-xl border border-tealbrand-200 px-3 py-2 text-xs font-semibold text-tealbrand-700" to="/app/products">
                  Add product
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {user?.role === 'Distributor' && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Outgoing" value={formatNumber(distributorRouteHealth.total)} hint="Total shipments" />
            <StatCard label="In transit" value={formatNumber(distributorRouteHealth.inTransit)} hint="Active routes" />
            <StatCard label="Late" value={formatNumber(distributorRouteHealth.late)} hint="> 3 days" />
          </div>
          <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
            <p className="text-sm font-semibold text-slate-900">Volume by region</p>
            <p className="mt-1 text-xs text-slate-500">Top destination regions.</p>
            <div className="mt-4">
              <DataTable
                headers={['Region', 'Shipments']}
                rows={volumeByRegion.map((row) => [row.region, formatNumber(row.count)])}
              />
            </div>
          </div>
        </div>
      )}

      {user?.role === 'Wholesaler/Pharmacy' && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Near-expiry lots" value={formatNumber(nearExpiryInventory.length)} hint="Next 90 days" />
            <StatCard
              label="Active notifications"
              value={formatNumber(notifications.length)}
              hint="Expiry alerts"
            />
            <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-5 sm:col-span-2">
              <p className="text-sm font-semibold text-slate-900">Quick actions</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link className="rounded-xl bg-tealbrand-600 px-3 py-2 text-xs font-semibold text-white" to="/app/inventory">
                  Dispense inventory
                </Link>
                <Link className="rounded-xl border border-tealbrand-200 px-3 py-2 text-xs font-semibold text-tealbrand-700" to="/app/notifications">
                  Review alerts
                </Link>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
            <p className="text-sm font-semibold text-slate-900">Fast-moving lots</p>
            <p className="mt-1 text-xs text-slate-500">Lowest on-hand quantities.</p>
            <div className="mt-4">
              <DataTable
                headers={['Lot', 'On hand']}
                rows={pharmacyFastMoving.map((row) => [row.lotNumber || '—', formatNumber(row.onHand)])}
              />
            </div>
          </div>
        </div>
      )}

      {user?.role === 'Regulator/Admin' && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
            <p className="text-sm font-semibold text-slate-900">Compliance risk by org</p>
            <p className="mt-1 text-xs text-slate-500">Out-of-range readings by organization.</p>
            <div className="mt-4">
              <DataTable
                headers={['Organization', 'Risk', 'Logs']}
                rows={riskByOrg.map((row) => [row.orgName, `${row.risk}%`, formatNumber(row.total)])}
              />
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
              <p className="text-sm font-semibold text-slate-900">Anomaly trend</p>
              <p className="mt-1 text-xs text-slate-500">Out-of-range events, last 7 days.</p>
              <div className="mt-4 h-56">
                <ResponsiveContainer>
                  <AreaChart data={anomalyTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" fontSize={12} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="count" stroke="#008080" fill="#cfe9e6" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
              <p className="text-sm font-semibold text-slate-900">Recent audits</p>
              <p className="mt-1 text-xs text-slate-500">Latest compliance events.</p>
              <div className="mt-4">
                <DataTable
                  headers={['Actor', 'Action', 'Time']}
                  rows={auditLogs.slice(0, 5).map((log) => [
                    log.actorUserId?.name || '—',
                    log.action,
                    formatDate(log.timestamp)
                  ])}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
        <p className="text-sm font-semibold text-slate-900">Next steps</p>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li>Review inventory and shipment activity for your organization.</li>
          <li>Log compliance temperature readings before dispatch.</li>
          <li>Use traceability search to inspect batch transfers.</li>
        </ul>
      </div>
    </div>
  );
};

export default DashboardHome;
