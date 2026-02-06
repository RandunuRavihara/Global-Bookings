import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function AdBanner({ type = 'banner', className = '' }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [ads, setAds] = useState([]);
    const [currentAdIndex, setCurrentAdIndex] = useState(0);

    // Don't show ads to Pro/Business users
    const shouldShowAds = !user || user.subscription_tier === 'free' || user.show_ads;

    useEffect(() => {
        if (!shouldShowAds) return;

        const fetchAds = async () => {
            try {
                const response = await fetch(`/api/ads?type=${type}&limit=5`);
                const data = await response.json();
                setAds(data);
            } catch (error) {
                console.error('Failed to load ads:', error);
            }
        };

        fetchAds();
    }, [type, shouldShowAds]);

    // Rotate ads every 10 seconds
    useEffect(() => {
        if (ads.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentAdIndex((prev) => (prev + 1) % ads.length);
        }, 10000);

        return () => clearInterval(interval);
    }, [ads.length]);

    const handleAdClick = async (ad) => {
        try {
            await fetch(`/api/ads/${ad.id}/click`, { method: 'POST' });
        } catch (error) {
            console.error('Failed to record click:', error);
        }

        if (ad.link_url) {
            window.open(ad.link_url, '_blank', 'noopener,noreferrer');
        }
    };

    if (!shouldShowAds || ads.length === 0) {
        return null;
    }

    const currentAd = ads[currentAdIndex];

    if (type === 'banner') {
        return (
            <div className={`relative bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg overflow-hidden ${className}`}>
                <div
                    className="cursor-pointer"
                    onClick={() => handleAdClick(currentAd)}
                >
                    {currentAd.image_path ? (
                        <img
                            src={`/storage/${currentAd.image_path}`}
                            alt={currentAd.title}
                            className="w-full h-24 object-cover"
                        />
                    ) : (
                        <div className="p-4">
                            <h4 className="text-white font-semibold text-sm">{currentAd.title}</h4>
                            {currentAd.description && (
                                <p className="text-gray-400 text-xs mt-1 line-clamp-2">{currentAd.description}</p>
                            )}
                        </div>
                    )}
                </div>
                <div className="absolute top-1 right-1">
                    <span className="text-[10px] text-gray-500 bg-gray-900/80 px-1 rounded">Ad</span>
                </div>
                {ads.length > 1 && (
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                        {ads.map((_, idx) => (
                            <span
                                key={idx}
                                className={`w-1.5 h-1.5 rounded-full ${idx === currentAdIndex ? 'bg-purple-500' : 'bg-gray-600'}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    if (type === 'sidebar') {
        return (
            <div className={`bg-gray-800 rounded-lg p-4 ${className}`}>
                <div
                    className="cursor-pointer"
                    onClick={() => handleAdClick(currentAd)}
                >
                    {currentAd.image_path && (
                        <img
                            src={`/storage/${currentAd.image_path}`}
                            alt={currentAd.title}
                            className="w-full h-32 object-cover rounded-lg mb-3"
                        />
                    )}
                    <h4 className="text-white font-semibold text-sm">{currentAd.title}</h4>
                    {currentAd.description && (
                        <p className="text-gray-400 text-xs mt-1 line-clamp-3">{currentAd.description}</p>
                    )}
                    {currentAd.link_url && (
                        <span className="text-purple-400 text-xs mt-2 inline-block hover:underline">
                            Learn more →
                        </span>
                    )}
                </div>
                <div className="mt-2 text-right">
                    <span className="text-[10px] text-gray-500">Sponsored</span>
                </div>
            </div>
        );
    }

    if (type === 'featured') {
        return (
            <div className={`bg-gradient-to-r from-purple-900/50 to-gray-800 border border-purple-500/30 rounded-xl p-6 ${className}`}>
                <div className="flex items-start gap-4">
                    {currentAd.image_path && (
                        <img
                            src={`/storage/${currentAd.image_path}`}
                            alt={currentAd.title}
                            className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                        />
                    )}
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] text-purple-400 bg-purple-900/50 px-2 py-0.5 rounded">Featured</span>
                        </div>
                        <h4
                            className="text-white font-semibold cursor-pointer hover:text-purple-300"
                            onClick={() => handleAdClick(currentAd)}
                        >
                            {currentAd.title}
                        </h4>
                        {currentAd.description && (
                            <p className="text-gray-400 text-sm mt-1">{currentAd.description}</p>
                        )}
                        {currentAd.link_url && (
                            <button
                                onClick={() => handleAdClick(currentAd)}
                                className="mt-3 text-sm text-purple-400 hover:text-purple-300 font-medium"
                            >
                                Learn more →
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return null;
}
