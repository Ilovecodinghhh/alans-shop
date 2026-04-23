import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import type { DashboardStats } from '../../lib/types';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  useEffect(() => { api<DashboardStats>('/api/admin/stats').then(setStats).catch(() => {}); }, []);

  if (!stats) return <div className="text-center py-20 text-gray-400">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
      <p className="text-gray-500 mb-8">Overview of your store</p>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: stats.totalUsers, emoji: '👥' },
          { label: 'Active Today', value: stats.activeToday, emoji: '🟢' },
          { label: 'Total Orders', value: stats.totalOrders, emoji: '📦' },
          { label: 'Pending', value: stats.pendingOrders, emoji: '⏳' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-pastel-green/20 p-5">
            <div className="text-2xl mb-1">{s.emoji}</div>
            <div className="text-2xl font-bold text-gray-800">{s.value.toLocaleString()}</div>
            <div className="text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue */}
      <div className="bg-white rounded-2xl border border-pastel-green/20 p-6 mb-8">
        <h2 className="font-semibold text-gray-800 mb-4">Revenue</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div><div className="text-2xl font-bold text-primary-700">${stats.revenue.today.toLocaleString()}</div><div className="text-xs text-gray-400">Today</div></div>
          <div><div className="text-2xl font-bold text-primary-700">${stats.revenue.week.toLocaleString()}</div><div className="text-xs text-gray-400">This Week</div></div>
          <div><div className="text-2xl font-bold text-primary-700">${stats.revenue.month.toLocaleString()}</div><div className="text-xs text-gray-400">This Month</div></div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/admin/products', label: 'Products', emoji: '📦' },
          { to: '/admin/orders', label: 'Orders', emoji: '🧾' },
          { to: '/admin/users', label: 'Users', emoji: '👥' },
          { to: '/admin/settings', label: 'Settings', emoji: '⚙️' },
        ].map((l, i) => (
          <Link key={i} to={l.to} className="bg-white rounded-2xl border border-pastel-green/20 p-5 hover:shadow-md transition text-center">
            <div className="text-3xl mb-2">{l.emoji}</div>
            <div className="font-medium text-gray-700">{l.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
