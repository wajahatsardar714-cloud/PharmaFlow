import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import { formatNumber } from '../lib/format';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';

const COLORS = ['#008080', '#63bbb3', '#95d1cc', '#3f8a7b'];

const Analytics = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      const payload = await apiRequest('/api/analytics/overview', { auth: true });
      setData(payload);
    };
    load();
  }, []);

  const chartData = data
    ? [
        { name: 'Shipments', value: data.shipments },
        { name: 'Inventory', value: data.inventoryItems },
        { name: 'Batches', value: data.batches }
      ]
    : [];

  const statusData = useMemo(() => {
    if (!data?.shipmentsByStatus) return [];
    return data.shipmentsByStatus.map((entry) => ({
      status: entry._id,
      count: entry.count
    }));
  }, [data]);

  const trendData = useMemo(() => {
    const results = [];
    if (!data?.shipmentsTrend) return results;
    const map = new Map(data.shipmentsTrend.map((entry) => [entry._id, entry.count]));
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = date.toISOString().slice(0, 10);
      results.push({
        date: key,
        count: map.get(key) || 0
      });
    }
    return results;
  }, [data]);

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Operational insights and shipment activity." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Shipments" value={formatNumber(data?.shipments)} hint="All statuses" />
        <StatCard label="Inventory items" value={formatNumber(data?.inventoryItems)} hint="Tracked lots" />
        <StatCard label="Active batches" value={formatNumber(data?.batches)} hint="Manufacturing output" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
          <p className="text-sm font-semibold text-slate-800">Operational mix</p>
          <p className="mt-1 text-xs text-slate-500">Current balance across major entities.</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90}>
                  {chartData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
          <p className="text-sm font-semibold text-slate-800">Shipment status</p>
          <p className="mt-1 text-xs text-slate-500">Distribution progress by stage.</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <BarChart data={statusData} margin={{ left: -10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="status" fontSize={12} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#008080" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
        <p className="text-sm font-semibold text-slate-800">Shipments last 7 days</p>
        <p className="mt-1 text-xs text-slate-500">Daily activity trend.</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer>
            <AreaChart data={trendData} margin={{ left: -10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#008080" fill="#cfe9e6" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data?.inventoryByOrg?.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-800">Top inventory holders</p>
          <DataTable
            headers={['Organization', 'Items', 'Units on hand']}
            rows={data.inventoryByOrg.map((entry) => [
              entry.orgName,
              formatNumber(entry.itemCount),
              formatNumber(entry.quantityOnHand)
            ])}
          />
        </div>
      )}
    </div>
  );
};

export default Analytics;
