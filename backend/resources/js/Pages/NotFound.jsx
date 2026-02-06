import { Link } from '@inertiajs/react';
import AppLayout from '../Layouts/AppLayout';

export default function NotFound() {
  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-4xl font-bold">Page not found</h1>
        <p className="text-slate-600">The page you are looking for does not exist.</p>
        <Link href="/" className="inline-flex h-10 px-4 rounded-md bg-blue-600 text-white">Back to home</Link>
      </div>
    </AppLayout>
  );
}
