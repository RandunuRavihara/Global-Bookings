import { Link, usePage } from '@inertiajs/react';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <nav className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-lg">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-sm">BG</span>
                        <span>BookGlobal</span>
                    </Link>
                    <div className="flex items-center gap-2 text-sm">
                        <Link href="/dashboard" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">Dashboard</Link>
                        <Link href="/services" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">Services</Link>
                        <Link href="/profile-builder" className="px-3 py-2 rounded-md hover:text-blue-700 hover:bg-blue-50">Profile</Link>
                        <span className="px-3 py-2 rounded-md bg-slate-100 text-slate-700">{user?.name}</span>
                        <Link href="/logout" method="post" as="button" className="px-3 py-2 rounded-md border border-slate-200 hover:bg-slate-100">Log out</Link>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white shadow">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main>{children}</main>
        </div>
    );
}
