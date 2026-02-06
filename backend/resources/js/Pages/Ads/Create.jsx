import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function CreateAd() {
    const [myAds, setMyAds] = useState([]);
    const [loading, setLoading] = useState(true);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        image: null,
        link_url: '',
        type: 'banner',
        starts_at: '',
        ends_at: '',
    });

    useEffect(() => {
        fetchMyAds();
    }, []);

    const fetchMyAds = async () => {
        try {
            const response = await fetch('/ads');
            const ads = await response.json();
            setMyAds(ads);
        } catch (error) {
            console.error('Failed to fetch ads:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('description', data.description || '');
        formData.append('link_url', data.link_url || '');
        formData.append('type', data.type);
        if (data.starts_at) formData.append('starts_at', data.starts_at);
        if (data.ends_at) formData.append('ends_at', data.ends_at);
        if (data.image) formData.append('image', data.image);

        try {
            const response = await fetch('/ads', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: formData,
            });

            if (response.ok) {
                reset();
                fetchMyAds();
            }
        } catch (error) {
            console.error('Failed to create ad:', error);
        }
    };

    const handleDelete = async (adId) => {
        if (!confirm('Are you sure you want to delete this ad?')) return;

        try {
            const response = await fetch(`/ads/${adId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
            });

            if (response.ok) {
                fetchMyAds();
            }
        } catch (error) {
            console.error('Failed to delete ad:', error);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-yellow-900 text-yellow-300',
            active: 'bg-green-900 text-green-300',
            paused: 'bg-gray-700 text-gray-300',
            rejected: 'bg-red-900 text-red-300',
        };
        return badges[status] || badges.pending;
    };

    return (
        <AppLayout>
            <Head title="Create Advertisement" />

            <div className="min-h-screen bg-gray-900 py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold text-white mb-8">Advertisement Manager</h1>

                    {/* Create Ad Form */}
                    <div className="bg-gray-800 rounded-xl p-6 mb-8">
                        <h2 className="text-xl font-semibold text-white mb-6">Create New Ad</h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Ad Title *
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="Enter your ad title"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    rows={3}
                                    placeholder="Describe your ad (optional)"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Ad Image
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setData('image', e.target.files[0])}
                                    className="w-full text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                                />
                                <p className="text-xs text-gray-500 mt-1">Recommended: 728x90 for banner, 300x250 for sidebar</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Link URL
                                </label>
                                <input
                                    type="url"
                                    value={data.link_url}
                                    onChange={(e) => setData('link_url', e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="https://your-website.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Ad Type *
                                </label>
                                <select
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                >
                                    <option value="banner">Banner (Top/Bottom)</option>
                                    <option value="sidebar">Sidebar</option>
                                    <option value="featured">Featured (Premium)</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Start Date (Optional)
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={data.starts_at}
                                        onChange={(e) => setData('starts_at', e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        End Date (Optional)
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={data.ends_at}
                                        onChange={(e) => setData('ends_at', e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full py-3 px-6 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                            >
                                {processing ? 'Creating...' : 'Create Advertisement'}
                            </button>
                        </form>
                    </div>

                    {/* My Ads List */}
                    <div className="bg-gray-800 rounded-xl p-6">
                        <h2 className="text-xl font-semibold text-white mb-6">My Advertisements</h2>

                        {loading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
                            </div>
                        ) : myAds.length === 0 ? (
                            <div className="text-center py-8 text-gray-400">
                                <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                                </svg>
                                <p>You haven't created any ads yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {myAds.map((ad) => (
                                    <div key={ad.id} className="flex items-center gap-4 bg-gray-700 rounded-lg p-4">
                                        {ad.image_path ? (
                                            <img
                                                src={`/storage/${ad.image_path}`}
                                                alt={ad.title}
                                                className="w-20 h-20 object-cover rounded-lg"
                                            />
                                        ) : (
                                            <div className="w-20 h-20 bg-gray-600 rounded-lg flex items-center justify-center">
                                                <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-white font-medium">{ad.title}</h3>
                                                <span className={`text-xs px-2 py-0.5 rounded ${getStatusBadge(ad.status)}`}>
                                                    {ad.status}
                                                </span>
                                            </div>
                                            <p className="text-gray-400 text-sm line-clamp-1">{ad.description}</p>
                                            <div className="flex gap-4 mt-2 text-xs text-gray-500">
                                                <span>👁 {ad.impressions || 0} views</span>
                                                <span>🖱 {ad.clicks || 0} clicks</span>
                                                <span>📊 {((ad.clicks / (ad.impressions || 1)) * 100).toFixed(1)}% CTR</span>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleDelete(ad.id)}
                                                className="p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
