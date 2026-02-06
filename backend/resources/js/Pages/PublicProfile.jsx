import { Link } from '@inertiajs/react';
import AppLayout from '../Layouts/AppLayout';

export default function PublicProfile({ user, services = [] }) {
  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-10 space-y-8">
        <div className="bg-white/90 backdrop-blur border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white grid place-items-center text-xl font-semibold">
              {user?.name?.[0] ?? 'B'}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user?.name || 'User name'}</h1>
              <p className="text-slate-600">{user?.headline || 'Headline'}</p>
              {user?.subheadline && <p className="text-sm text-slate-500">{user.subheadline}</p>}
            </div>
          </div>
          <Link
            href={`/book/${user?.id}`}
            className="inline-flex h-11 px-5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20"
          >
            Book a session
          </Link>
        </div>

        <div className="bg-white/90 backdrop-blur border border-slate-200 rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-blue-700">Services</p>
              <h2 className="text-xl font-semibold">Available to book</h2>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600">Updated live</span>
          </div>
          {services.length === 0 && <p className="text-sm text-slate-600 rounded-xl border border-dashed p-6 bg-slate-50/80">No services published yet.</p>}
          <ul className="space-y-3">
            {services.map((service) => (
              <li key={service.id} className="p-4 border rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white shadow-xs">
                <div>
                  <div className="font-semibold text-slate-900">{service.name}</div>
                  <div className="text-sm text-slate-600">{service.description}</div>
                  <div className="text-sm text-slate-600">{service.duration} mins • ${(service.price / 100).toFixed(2)}</div>
                </div>
                <Link
                  href={`/book/${user.id}`}
                  className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold flex items-center justify-center shadow-sm hover:brightness-95"
                >
                  Book
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppLayout>
  );
}
