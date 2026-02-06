import { useState } from 'react';
import AuthenticatedLayout from '../../Layouts/AuthenticatedLayout';

function StatCard({ title, value, icon, color = 'blue', subtext }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    amber: 'from-amber-500 to-amber-600',
    red: 'from-red-500 to-red-600',
    indigo: 'from-indigo-500 to-indigo-600',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white text-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function RevenueChart({ data }) {
  if (!data?.length) return null;
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-800 mb-4">Revenue (Last 6 Months)</h3>
      <div className="flex items-end gap-2 h-40">
        {data.map((item) => (
          <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-xs text-slate-500 font-medium">${(item.revenue / 100).toFixed(0)}</span>
            <div
              className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-500 min-h-[4px]"
              style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}
            />
            <span className="text-[10px] text-slate-400 mt-1">{item.month.split(' ')[0]}</span>
            <span className="text-[10px] text-slate-400">{item.bookings} bookings</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecentBookingsTable({ bookings }) {
  const statusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">Recent Bookings</h3>
        <span className="text-sm text-slate-400">Last 10</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Client</th>
              <th className="text-left px-5 py-3 font-medium">Service</th>
              <th className="text-left px-5 py-3 font-medium">Provider</th>
              <th className="text-left px-5 py-3 font-medium">Date</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-right px-5 py-3 font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings?.map((booking) => (
              <tr key={booking.id} className="hover:bg-slate-50 transition">
                <td className="px-5 py-3 text-slate-800">{booking.client_name}</td>
                <td className="px-5 py-3 text-slate-600">{booking.service_name || '—'}</td>
                <td className="px-5 py-3 text-slate-600">{booking.provider_name || '—'}</td>
                <td className="px-5 py-3 text-slate-500">{booking.booking_date}</td>
                <td className="px-5 py-3">{statusBadge(booking.status)}</td>
                <td className="px-5 py-3 text-right font-medium">${((booking.amount || 0) / 100).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!bookings || bookings.length === 0) && (
          <div className="text-center py-8 text-slate-400">No bookings yet.</div>
        )}
      </div>
    </div>
  );
}

function TopProviders({ providers }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-800 mb-4">Top Providers</h3>
      <div className="space-y-3">
        {providers?.map((provider, idx) => (
          <div key={provider.id} className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-400 w-5">#{idx + 1}</span>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
              {provider.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{provider.name}</p>
              <p className="text-xs text-slate-400">{provider.bookings_count} bookings • {provider.services_count} services</p>
            </div>
            <span className="text-sm font-semibold text-green-600">${((provider.revenue || 0) / 100).toFixed(0)}</span>
          </div>
        ))}
        {(!providers || providers.length === 0) && (
          <p className="text-sm text-slate-400">No providers yet.</p>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard({ stats = {}, recentBookings = [], revenueChart = [], topProviders = [] }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState(null);
  const [usersLoading, setUsersLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadUsers = async (search = '') => {
    setUsersLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await fetch(`/admin/api/users?${params}`, {
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (res.ok) setUsers(await res.json());
    } catch {
      // fail silently
    } finally {
      setUsersLoading(false);
    }
  };

  const toggleAdmin = async (userId) => {
    try {
      await fetch(`/admin/api/users/${userId}/toggle-admin`, {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
        },
      });
      loadUsers(searchQuery);
    } catch { /* ignore */ }
  };

  const toggleActive = async (userId) => {
    try {
      await fetch(`/admin/api/users/${userId}/toggle-active`, {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
        },
      });
      loadUsers(searchQuery);
    } catch { /* ignore */ }
  };

  return (
    <AuthenticatedLayout>
      <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm">Platform overview and management</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => { setActiveTab('users'); loadUsers(); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'users' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Users
            </button>
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <StatCard title="Total Users" value={stats.total_users || 0} icon="👥" color="blue" subtext={`${stats.active_users || 0} active`} />
              <StatCard title="Service Providers" value={stats.total_providers || 0} icon="🎯" color="indigo" subtext={`${stats.active_services || 0} services`} />
              <StatCard title="Total Bookings" value={stats.total_bookings || 0} icon="📅" color="green" subtext={`${stats.bookings_this_month || 0} this month`} />
              <StatCard title="Revenue" value={`$${((stats.total_revenue || 0) / 100).toFixed(0)}`} icon="💰" color="amber" subtext={`$${((stats.revenue_this_month || 0) / 100).toFixed(0)} this month`} />
              <StatCard title="Active Subscriptions" value={stats.active_subscriptions || 0} icon="⭐" color="purple" />
              <StatCard title="Pending Bookings" value={stats.pending_bookings || 0} icon="⏳" color="red" />
              <StatCard title="Average Rating" value={stats.average_rating || '—'} icon="⭐" color="amber" />
            </div>

            {/* Charts & Tables */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <RevenueChart data={revenueChart} />
              </div>
              <TopProviders providers={topProviders} />
            </div>

            <RecentBookingsTable bookings={recentBookings} />
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadUsers(searchQuery)}
                placeholder="Search users by name, email, or username..."
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <button onClick={() => loadUsers(searchQuery)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                Search
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="text-left px-5 py-3 font-medium">User</th>
                      <th className="text-left px-5 py-3 font-medium">Email</th>
                      <th className="text-center px-5 py-3 font-medium">Bookings</th>
                      <th className="text-center px-5 py-3 font-medium">Services</th>
                      <th className="text-center px-5 py-3 font-medium">Role</th>
                      <th className="text-center px-5 py-3 font-medium">Status</th>
                      <th className="text-center px-5 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users?.data?.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                              {user.name?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-slate-800">{user.name}</p>
                              <p className="text-xs text-slate-400">@{user.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-600">{user.email}</td>
                        <td className="px-5 py-3 text-center">{user.bookings_count}</td>
                        <td className="px-5 py-3 text-center">{user.services_count}</td>
                        <td className="px-5 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.is_admin ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>
                            {user.is_admin ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => toggleAdmin(user.id)} className="px-2 py-1 text-xs bg-purple-50 text-purple-600 rounded hover:bg-purple-100 transition">
                              {user.is_admin ? 'Remove Admin' : 'Make Admin'}
                            </button>
                            <button onClick={() => toggleActive(user.id)} className="px-2 py-1 text-xs bg-slate-50 text-slate-600 rounded hover:bg-slate-100 transition">
                              {user.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {usersLoading && (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full" />
                  </div>
                )}
                {!usersLoading && !users?.data?.length && (
                  <div className="text-center py-8 text-slate-400">No users found.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthenticatedLayout>
  );
}
