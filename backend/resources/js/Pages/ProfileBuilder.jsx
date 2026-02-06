import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

export default function ProfileBuilder({ user }) {
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
  const { data, setData } = useForm({
    name: user?.name ?? '',
    username: user?.username ?? '',
    bio: user?.bio ?? '',
    headline: user?.headline ?? '',
    subheadline: user?.subheadline ?? '',
    theme_color: user?.theme_color ?? 'blue',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    await fetch(`/api/users/${user.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrf,
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'same-origin',
      body: JSON.stringify(data),
    });
    setSaving(false);
    setSaved(true);
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-blue-700">Brand</p>
            <h1 className="text-3xl font-bold">Profile Builder</h1>
            <p className="text-slate-600">Control what your public page looks like.</p>
          </div>
          {saved && <span className="text-xs px-3 py-1 rounded-full bg-green-50 text-green-700">Saved</span>}
        </div>

        <form onSubmit={submit} className="bg-white/90 backdrop-blur rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <input className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.name} onChange={(e) => setData('name', e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium">Username</label>
              <input className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.username} onChange={(e) => setData('username', e.target.value)} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Headline</label>
              <input className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.headline} onChange={(e) => setData('headline', e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium">Subheadline</label>
              <input className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.subheadline} onChange={(e) => setData('subheadline', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Bio</label>
            <textarea className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" rows={4} value={data.bio} onChange={(e) => setData('bio', e.target.value)} />
          </div>
          <div className="grid md:grid-cols-[1fr_0.25fr] gap-3 items-center">
            <div>
              <label className="text-sm font-medium">Theme color</label>
              <input className="mt-1 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200" value={data.theme_color} onChange={(e) => setData('theme_color', e.target.value)} />
            </div>
            <div className="h-full w-full rounded-xl border bg-gradient-to-r from-blue-600 to-indigo-600" aria-hidden />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="h-11 px-5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20 disabled:opacity-60" disabled={saving}>
              {saving ? 'Saving…' : 'Save profile'}
            </button>
            <span className="text-sm text-slate-500">Changes apply to your public page instantly.</span>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
