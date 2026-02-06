import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

function NavLink({ href, children, active }) {
    return (
        <Link
            href={href}
            className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                active
                    ? 'text-blue-700 bg-blue-50'
                    : 'hover:text-blue-700 hover:bg-blue-50'
            }`}
        >
            {children}
        </Link>
    );
}

function MobileNavLink({ href, children, active, ...props }) {
    return (
        <Link
            href={href}
            className={`block px-4 py-3 text-sm font-medium border-b border-slate-100 transition ${
                active ? 'text-blue-700 bg-blue-50' : 'hover:bg-slate-50'
            }`}
            {...props}
        >
            {children}
        </Link>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const { auth, ziggy } = usePage().props;
    const user = auth.user;
    const currentPath = ziggy?.location ? new URL(ziggy.location).pathname : '';
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (path) => currentPath.startsWith(path);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <nav className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-lg">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-sm">BG</span>
                        <span className="hidden sm:inline">BookGlobal</span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-1">
                        <NavLink href="/dashboard" active={isActive('/dashboard')}>Dashboard</NavLink>
                        <NavLink href="/services" active={isActive('/services')}>Services</NavLink>
                        <NavLink href="/search" active={isActive('/search')}>Search</NavLink>
                        <NavLink href="/profile-builder" active={isActive('/profile-builder')}>Profile</NavLink>
                        <NavLink href="/my-bookings" active={isActive('/my-bookings')}>My Bookings</NavLink>
                        {user?.is_admin && (
                            <NavLink href="/admin" active={isActive('/admin')}>
                                <span className="flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                    Admin
                                </span>
                            </NavLink>
                        )}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        <span className="hidden sm:inline px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium">{user?.name}</span>
                        <Link href="/logout" method="post" as="button" className="hidden md:inline px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-sm transition">Log out</Link>

                        {/* Mobile hamburger */}
                        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-slate-100">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                {mobileOpen
                                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                }
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile dropdown */}
                {mobileOpen && (
                    <div className="md:hidden bg-white border-t">
                        <MobileNavLink href="/dashboard" active={isActive('/dashboard')}>Dashboard</MobileNavLink>
                        <MobileNavLink href="/services" active={isActive('/services')}>Services</MobileNavLink>
                        <MobileNavLink href="/search" active={isActive('/search')}>Search</MobileNavLink>
                        <MobileNavLink href="/profile-builder" active={isActive('/profile-builder')}>Profile</MobileNavLink>
                        <MobileNavLink href="/my-bookings" active={isActive('/my-bookings')}>My Bookings</MobileNavLink>
                        {user?.is_admin && <MobileNavLink href="/admin" active={isActive('/admin')}>⚙️ Admin</MobileNavLink>}
                        <div className="p-4 flex items-center justify-between bg-slate-50">
                            <span className="text-sm text-slate-600">{user?.name}</span>
                            <Link href="/logout" method="post" as="button" className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-sm">Log out</Link>
                        </div>
                    </div>
                )}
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
