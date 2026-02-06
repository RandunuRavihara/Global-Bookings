import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

export default function Services({ services = [] }) {
  const [items, setItems] = useState(services);
  const { data, setData, reset } = useForm({
    name: '',
    description: '',
    duration: 30,
    price: 5000,
    is_active: true,
  });
  const [saving, setSaving] = useState(false);

  const csrf = document.querySelector('meta[name="csrf-token"]')?.content ?? '';

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/services', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrf,
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'same-origin',
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const json = await res.json();
      setItems([json, ...items]);
      reset();
    }
    setSaving(false);
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-blue-700">Offers</p>
            <h1 className="text-3xl font-bold">Services</h1>
            <p className="text-slate-600">Create what clients can book and charge for.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700">Stripe ready</span>
            <span className="px-3 py-1 rounded-full bg-slate-100">Drag & drop not required</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <form onSubmit={submit} className="bg-white/90 backdrop-blur p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-1">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">New service</h2>
              <span className="text-xs text-slate-500">Live in minutes</span>
            </div>
            <div>
              <label className="text-sm font-medium">Name</label>
              <input className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Duration (mins)</label>
                <input type="number" className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.duration} onChange={(e) => setData('duration', Number(e.target.value))} />
              </div>
              <div>
                <label className="text-sm font-medium">Price (cents)</label>
                <input type="number" className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.price} onChange={(e) => setData('price', Number(e.target.value))} />
              </div>
            </div>
            <button type="submit" className="h-11 w-full px-4 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20 disabled:opacity-60" disabled={saving}>
              {saving ? 'Saving…' : 'Save service'}
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              {[{ label: 'Total services', value: items.length }, { label: 'Default duration', value: `${data.duration} mins` }, { label: 'Default price', value: `$${(data.price / 100).toFixed(2)}` }].map((stat, i) => (
                <div key={i} className="rounded-xl border bg-white/90 p-4 shadow-sm">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-xl font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white/90 backdrop-blur p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Your services</h2>
                <span className="text-xs text-slate-500">Sorted newest first</span>
              </div>
              {items.length === 0 && (
                <div className="text-sm text-slate-600 rounded-xl border border-dashed p-6 text-center bg-slate-50/80">
                  No services yet. Create your first offer to start booking.
                </div>
              )}
              <ul className="space-y-3">
                {items.map((service) => (
                  <li key={service.id} className="border rounded-xl p-4 flex items-center justify-between bg-white shadow-xs">
                    <div>
                      <div className="font-semibold text-slate-900">{service.name}</div>
                      <div className="text-sm text-slate-600">{service.description}</div>
                      <div className="text-sm text-slate-600">{service.duration} mins • ${(service.price / 100).toFixed(2)}</div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${service.is_active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {service.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
