import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <div className="grid md:grid-cols-3 gap-4">
                        {[{ label: 'Bookings this week', value: '—' }, { label: 'Revenue', value: '$—' }, { label: 'Services live', value: '—' }].map((card, i) => (
                            <div key={i} className="overflow-hidden bg-white shadow-sm sm:rounded-lg border border-slate-100">
                                <div className="p-5">
                                    <p className="text-sm text-slate-500">{card.label}</p>
                                    <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg border border-slate-100">
                        <div className="p-6 text-gray-900">
                            You're logged in. Check Services to publish offers and Landing to view your public page.
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
