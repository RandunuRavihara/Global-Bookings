<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClientPortalController extends Controller
{
    public function __construct(
        protected BookingService $bookingService
    ) {}

    /**
     * Client portal - lookup bookings by email.
     */
    public function index()
    {
        return Inertia::render('ClientPortal');
    }

    /**
     * Lookup client bookings by email.
     */
    public function lookup(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $bookings = Booking::forClient($request->email)
            ->with(['service:id,name,duration,price', 'user:id,name,username,avatar_url'])
            ->latest('booking_date')
            ->get()
            ->map(fn ($b) => [
                'id' => $b->id,
                'service_name' => $b->service?->name,
                'provider_name' => $b->user?->name,
                'provider_username' => $b->user?->username,
                'provider_avatar' => $b->user?->avatar_url,
                'booking_date' => $b->booking_date?->format('M d, Y'),
                'booking_time' => $b->booking_date?->format('H:i'),
                'duration' => $b->service?->duration,
                'status' => $b->status,
                'payment_status' => $b->payment_status,
                'amount' => $b->amount,
                'currency' => $b->currency,
                'can_cancel' => $b->canBeCancelled(),
                'can_reschedule' => $b->canBeRescheduled(),
                'has_review' => $b->review()->exists(),
                'notes' => $b->notes,
            ]);

        $upcoming = $bookings->filter(fn ($b) => in_array($b['status'], ['pending', 'confirmed']));
        $past = $bookings->filter(fn ($b) => in_array($b['status'], ['completed', 'cancelled']));

        return response()->json([
            'upcoming' => $upcoming->values(),
            'past' => $past->values(),
            'total' => $bookings->count(),
        ]);
    }

    /**
     * Client self-service cancellation.
     */
    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'reason' => 'nullable|string|max:500',
        ]);

        // Verify the client owns this booking
        if ($booking->client_email !== $request->email) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if (!$booking->canBeCancelled()) {
            return response()->json(['error' => 'This booking cannot be cancelled'], 400);
        }

        $result = $this->bookingService->cancelBooking(
            $booking,
            $request->input('reason', 'Cancelled by client'),
            false
        );

        if (!$result['success']) {
            return response()->json(['error' => $result['error']], 400);
        }

        return response()->json([
            'success' => true,
            'message' => 'Booking cancelled successfully',
        ]);
    }

    /**
     * Client self-service rescheduling.
     */
    public function reschedule(Request $request, Booking $booking): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'booking_date' => 'required|date|after:now',
        ]);

        // Verify the client owns this booking
        if ($booking->client_email !== $request->email) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if (!$booking->canBeRescheduled()) {
            return response()->json(['error' => 'This booking cannot be rescheduled'], 400);
        }

        $newDate = Carbon::parse($request->booking_date);

        // Check availability for new time
        $service = $booking->service;
        if (!$this->bookingService->isWithinAvailability($booking->user_id, $newDate, $service->duration)) {
            return response()->json(['error' => 'Selected time is outside provider availability'], 400);
        }

        // Check for conflicts (excluding current booking)
        if ($this->bookingService->hasConflict($booking->user_id, $newDate, $service->duration + ($service->buffer_minutes ?? 0), $booking->id)) {
            return response()->json(['error' => 'This time slot is already booked'], 400);
        }

        $booking->update([
            'booking_date' => $newDate,
            'start_time' => $newDate->format('H:i'),
            'end_time' => $newDate->copy()->addMinutes($service->duration)->format('H:i'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Booking rescheduled successfully',
            'new_date' => $newDate->format('M d, Y H:i'),
        ]);
    }
}
