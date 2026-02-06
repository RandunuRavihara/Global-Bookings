import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

function StatCard({ label, value, icon, color = 'blue' }) {
    const colors = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        purple: 'bg-purple-50 text-purple-600',
        amber: 'bg-amber-50 text-amber-600',
    };
    return (
        <div className="overflow-hidden bg-white shadow-sm rounded-xl border border-slate-100 hover:shadow-md transition">
            <div className="p-5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
                    </div>
                    <div className={`w-10 h-10 rounded-lg ${colors[color]} flex items-center justify-center text-lg`}>
                        {icon}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const { auth } = usePage().props;
    const [stats, setStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch('/api/bookings?per_page=5', { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
                .then(r => r.json()).catch(() => ({ data: [] })),
            fetch('/api/services', { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
                .then(r => r.json()).catch(() => ({ data: [] })),
        ]).then(([bookingsRes, servicesRes]) => {
            const bookings = bookingsRes.data || [];
            const services = servicesRes.data || [];
            setRecentBookings(bookings.slice(0, 5));
            setStats({
                totalBookings: bookingsRes.meta?.total || bookings.length,
                confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
                pendingBookings: bookings.filter(b => b.status === 'pending').length,
                totalServices: services.length,
                activeServices: services.filter(s => s.is_active).length,
            });
        }).finally(() => setLoading(false));
    }, []);

    const statusBadge = (status) => {
        const styles = { pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700' };
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100'}`}>{status}</span>;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Dashboard</h2>
                    {auth?.user?.is_admin && (
                        <a href="/admin" className="px-3 py-1.5 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition">
                            Admin Panel →
                        </a>
                    )}
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Welcome */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
                        <h3 className="text-lg font-semibold">Welcome back, {auth?.user?.name}! 👋</h3>
                        <p className="text-blue-100 mt-1 text-sm">Here's an overview of your bookings and services.</p>
                        <div className="flex gap-3 mt-4">
                            <a href="/services" className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition">Manage Services</a>
                            <a href={`/p/${auth?.user?.username}`} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition" target="_blank">View Public Profile</a>
                        </div>
                    </div>

                    {/* Stats */}
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin h-8 w-8 border-3 border-blue-600 border-t-transparent rounded-full" />
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <StatCard label="Total Bookings" value={stats?.totalBookings || 0} icon="📅" color="blue" />
                                <StatCard label="Pending" value={stats?.pendingBookings || 0} icon="⏳" color="amber" />
                                <StatCard label="Confirmed" value={stats?.confirmedBookings || 0} icon="✅" color="green" />
                                <StatCard label="Active Services" value={`${stats?.activeServices || 0} / ${stats?.totalServices || 0}`} icon="🎯" color="purple" />
                            </div>

                            {/* Recent bookings */}
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                <div className="px-5 py-4 border-b flex items-center justify-between">
                                    <h3 className="font-semibold text-slate-800">Recent Bookings</h3>
                                    <a href="/services" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View all →</a>
                                </div>
                                {recentBookings.length > 0 ? (
                                    <div className="divide-y divide-slate-100">
                                        {recentBookings.map((booking) => (
                                            <div key={booking.id} className="px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-bold">
                                                        {booking.client_name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-800">{booking.client_name}</p>
                                                        <p className="text-xs text-slate-400">{booking.service?.name || 'Service'} • {booking.booking_date ? new Date(booking.booking_date).toLocaleDateString() : '—'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {statusBadge(booking.status)}
                                                    <span className="text-sm font-medium text-slate-600">${((booking.amount || 0) / 100).toFixed(2)}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 text-slate-400">
                                        <p className="text-3xl mb-2">📅</p>
                                        <p>No bookings yet. Share your profile to get started!</p>
                                    </div>
                                )}
                            </div>

                            {/* Quick links */}
                            <div className="grid sm:grid-cols-3 gap-4">
                                <a href="/profile-builder" className="block p-5 bg-white rounded-xl border border-slate-200 hover:shadow-md hover:border-blue-200 transition">
                                    <span className="text-2xl">🎨</span>
                                    <h3 className="font-semibold text-slate-800 mt-2">Profile Builder</h3>
                                    <p className="text-sm text-slate-500 mt-1">Customize your public profile page.</p>
                                </a>
                                <a href="/cv/edit" className="block p-5 bg-white rounded-xl border border-slate-200 hover:shadow-md hover:border-blue-200 transition">
                                    <span className="text-2xl">📄</span>
                                    <h3 className="font-semibold text-slate-800 mt-2">CV Builder</h3>
                                    <p className="text-sm text-slate-500 mt-1">Create and manage your professional CV.</p>
                                </a>
                                <a href="/pricing" className="block p-5 bg-white rounded-xl border border-slate-200 hover:shadow-md hover:border-blue-200 transition">
                                    <span className="text-2xl">⭐</span>
                                    <h3 className="font-semibold text-slate-800 mt-2">Upgrade Plan</h3>
                                    <p className="text-sm text-slate-500 mt-1">Unlock more features with Pro or Business.</p>
                                </a>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
