import { useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

export default function ClientPortal() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const lookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setActionMessage('');
    try {
      const res = await fetch('/api/client/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
        },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('No bookings found for this email.');
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      setError(err.message);
      setBookings(null);
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(bookingId);
    try {
      const res = await fetch(`/api/client/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
        },
        body: JSON.stringify({ email, reason: 'Cancelled by client' }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage('Booking cancelled successfully!');
        // Refresh bookings
        const refreshRes = await fetch('/api/client/lookup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
          },
          body: JSON.stringify({ email }),
        });
        if (refreshRes.ok) setBookings(await refreshRes.json());
      } else {
        setActionMessage(data.error || 'Failed to cancel booking.');
      }
    } catch {
      setActionMessage('Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const statusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">My Bookings</h1>
          <p className="text-slate-500">Enter your email to view and manage your bookings.</p>
        </div>

        {/* Email lookup form */}
        <form onSubmit={lookup} className="max-w-md mx-auto mb-8">
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your booking email..."
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Looking up...' : 'Look Up'}
            </button>
          </div>
        </form>

        {error && (
          <div className="text-center py-8 text-slate-500">
            <p className="text-4xl mb-3">📭</p>
            <p>{error}</p>
          </div>
        )}

        {actionMessage && (
          <div className="mb-4 bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-700 text-center">
            {actionMessage}
          </div>
        )}

        {bookings && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>Total: {bookings.total} bookings</span>
              <span>Upcoming: {bookings.upcoming?.length || 0}</span>
              <span>Past: {bookings.past?.length || 0}</span>
            </div>

            {/* Upcoming bookings */}
            {bookings.upcoming?.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-slate-800 mb-3">📅 Upcoming</h2>
                <div className="space-y-3">
                  {bookings.upcoming.map((booking) => (
                    <div key={booking.id} className="bg-white rounded-xl border border-slate-200 p-5">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                            {booking.provider_name?.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-800">{booking.service_name}</h3>
                            <p className="text-sm text-slate-500">with {booking.provider_name}</p>
                          </div>
                        </div>
                        {statusBadge(booking.status)}
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
                        <span>📅 {booking.booking_date}</span>
                        <span>🕐 {booking.booking_time}</span>
                        <span>⏱ {booking.duration} min</span>
                        {booking.amount > 0 && (
                          <span className="font-semibold text-blue-600">${(booking.amount / 100).toFixed(2)}</span>
                        )}
                      </div>
                      {booking.can_cancel && (
                        <div className="mt-3 pt-3 border-t flex gap-2">
                          <button
                            onClick={() => cancelBooking(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="px-4 py-1.5 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50"
                          >
                            {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Past bookings */}
            {bookings.past?.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-slate-800 mb-3">📋 Past</h2>
                <div className="space-y-3">
                  {bookings.past.map((booking) => (
                    <div key={booking.id} className="bg-white/80 rounded-xl border border-slate-200 p-5 opacity-80">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-700">{booking.service_name}</h3>
                          <p className="text-sm text-slate-500">with {booking.provider_name} • {booking.booking_date}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {statusBadge(booking.status)}
                          {booking.status === 'completed' && !booking.has_review && (
                            <span className="text-xs text-amber-600 font-medium">Leave a review</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {bookings.total === 0 && (
              <div className="text-center py-12 text-slate-500">
                <p className="text-4xl mb-3">📭</p>
                <p>No bookings found for this email address.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
