<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * Get reviews for a provider.
     */
    public function forProvider(string $providerId): JsonResponse
    {
        $reviews = Review::where('provider_id', $providerId)
            ->visible()
            ->with('service:id,name')
            ->latest()
            ->paginate(10);

        $stats = [
            'average_rating' => round(Review::forProvider($providerId)->visible()->avg('rating') ?? 0, 1),
            'total_reviews' => Review::forProvider($providerId)->visible()->count(),
            'distribution' => $this->getRatingDistribution($providerId),
        ];

        return response()->json([
            'reviews' => $reviews,
            'stats' => $stats,
        ]);
    }

    /**
     * Get reviews for a service.
     */
    public function forService(string $serviceId): JsonResponse
    {
        $reviews = Review::where('service_id', $serviceId)
            ->visible()
            ->latest()
            ->paginate(10);

        return response()->json($reviews);
    }

    /**
     * Submit a review for a completed booking.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'booking_id' => 'required|uuid|exists:bookings,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $booking = Booking::with('service')->findOrFail($validated['booking_id']);

        // Can only review completed bookings
        if ($booking->status !== 'completed') {
            return response()->json(['error' => 'Can only review completed bookings'], 400);
        }

        // Check for existing review
        if (Review::where('booking_id', $booking->id)->exists()) {
            return response()->json(['error' => 'This booking has already been reviewed'], 400);
        }

        $review = Review::create([
            'booking_id' => $booking->id,
            'service_id' => $booking->service_id,
            'provider_id' => $booking->user_id,
            'client_name' => $booking->client_name,
            'client_email' => $booking->client_email,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'review' => $review,
        ], 201);
    }

    /**
     * Get rating distribution for a provider.
     */
    private function getRatingDistribution(string $providerId): array
    {
        $distribution = [];
        for ($i = 5; $i >= 1; $i--) {
            $distribution[$i] = Review::forProvider($providerId)
                ->visible()
                ->where('rating', $i)
                ->count();
        }
        return $distribution;
    }
}
