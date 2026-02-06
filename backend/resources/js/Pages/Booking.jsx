import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

export default function Booking({ publicUser, services = [], availability = [] }) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const { data, setData, errors } = useForm({
    service_id: services[0]?.id ?? '',
    client_name: '',
    client_email: '',
    booking_date: '',
    notes: '',
  });

  useEffect(() => {
    if (!data.service_id && services.length) {
      setData('service_id', services[0].id);
    }
  }, [services]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);
    try {
      const res = await fetch('/bookings/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
        },
        credentials: 'same-origin',
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message || 'Unable to start checkout.');
      }

      const json = await res.json();
      if (json.checkout_url) {
        window.location.href = json.checkout_url;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-10 space-y-10">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-blue-700">Book with</p>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <h1 className="text-3xl font-bold">{publicUser?.name ?? 'Business Owner'}</h1>
              <p className="text-slate-600">Select a service and time to get started.</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600">Powered by Stripe</span>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <form onSubmit={submit} className="space-y-5 bg-white/90 backdrop-blur p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold">Service</label>
                  <select
                    className="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    value={data.service_id}
                    onChange={(e) => setData('service_id', e.target.value)}
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} — ${(service.price / 100).toFixed(2)}
                      </option>
                    ))}
                  </select>
                  {errors.service_id && <p className="text-sm text-red-500 mt-1">{errors.service_id}</p>}
                </div>
                <div>
                  <label className="text-sm font-semibold">Preferred date & time</label>
                  <input
                    type="datetime-local"
                    className="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    value={data.booking_date}
                    onChange={(e) => setData('booking_date', e.target.value)}
                    required
                  />
                  {errors.booking_date && <p className="text-sm text-red-500 mt-1">{errors.booking_date}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold">Your name</label>
                  <input
                    className="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    value={data.client_name}
                    onChange={(e) => setData('client_name', e.target.value)}
                    required
                  />
                  {errors.client_name && <p className="text-sm text-red-500 mt-1">{errors.client_name}</p>}
                </div>
                <div>
                  <label className="text-sm font-semibold">Email</label>
                  <input
                    type="email"
                    className="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    value={data.client_email}
                    onChange={(e) => setData('client_email', e.target.value)}
                    required
                  />
                  {errors.client_email && <p className="text-sm text-red-500 mt-1">{errors.client_email}</p>}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold">Notes (optional)</label>
                <textarea
                  className="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  rows={3}
                  value={data.notes}
                  onChange={(e) => setData('notes', e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="text-sm text-slate-600">Secure checkout via Stripe. You will be redirected to pay.</div>
                <button
                  type="submit"
                  className="h-11 px-6 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20 disabled:opacity-60"
                  disabled={processing}
                >
                  {processing ? 'Processing…' : 'Continue to payment'}
                </button>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-white/90 backdrop-blur p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Availability</h3>
                <span className="text-xs text-slate-500">Local time</span>
              </div>
              {availability.length === 0 && <p className="text-sm text-slate-600 rounded-lg border border-dashed p-4 bg-slate-50/80">No availability provided yet.</p>}
              <ul className="space-y-2 text-sm text-slate-800">
                {availability.map((slot) => (
                  <li key={slot.id} className="flex justify-between rounded-lg border px-3 py-2 bg-slate-50/80">
                    <span>Day {slot.day_of_week}</span>
                    <span>{slot.start_time}–{slot.end_time}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-5 rounded-2xl shadow-md">
              <p className="font-semibold mb-1">What happens next</p>
              <ol className="list-decimal list-inside space-y-1 text-sm text-blue-50">
                <li>Pick a service and time.</li>
                <li>Complete payment securely.</li>
                <li>Receive instant confirmation and calendar invite.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
