import { Link, usePage } from '@inertiajs/react';

export default function AppLayout({ children }) {
  const { auth } = usePage().props;
  const user = auth?.user;
  const canCreateAds = user?.subscription_tier === 'pro' || user?.subscription_tier === 'business';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-sm">BG</span>
            <span>BookGlobal</span>
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/pricing" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">Pricing</Link>
            <Link href="/services" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">Services</Link>
            <Link href="/dashboard" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">Dashboard</Link>
            {user ? (
              <>
                <Link href="/cv/edit" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">My CV</Link>
                {canCreateAds && (
                  <Link href="/ads/create" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">My Ads</Link>
                )}
                <div className="flex items-center gap-2 ml-2">
                  {user.subscription_tier && user.subscription_tier !== 'free' && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-full capitalize">
                      {user.subscription_tier}
                    </span>
                  )}
                  <span className="px-3 py-2 rounded-md bg-slate-100 text-slate-700">{user.name}</span>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="px-4 py-2 rounded-md border border-blue-600 text-blue-600 font-medium hover:bg-blue-50">Login</Link>
                <Link href="/register" className="px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:brightness-95">Sign Up</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
