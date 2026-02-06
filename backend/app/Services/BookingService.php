<?php

namespace App\Services;

use App\Models\Availability;
use App\Models\Booking;
use App\Models\Service;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class BookingService
{
    /**
     * Check if a booking conflicts with existing bookings.
     *
     * @param string $userId The service provider's user ID
     * @param Carbon $bookingDate The requested booking date/time
     * @param int $duration Duration in minutes
     * @param string|null $excludeBookingId Booking ID to exclude (for updates)
     * @return bool True if there's a conflict
     */
    public function hasConflict(string $userId, Carbon $bookingDate, int $duration, ?string $excludeBookingId = null): bool
    {
        $bookingEnd = $bookingDate->copy()->addMinutes($duration);

        // Get all relevant bookings and check for overlap in PHP (database agnostic)
        $query = Booking::where('user_id', $userId)
            ->whereIn('status', ['pending', 'confirmed'])
            ->with('service');

        if ($excludeBookingId) {
            $query->where('id', '!=', $excludeBookingId);
        }

        $existingBookings = $query->get();

        foreach ($existingBookings as $existing) {
            $existingStart = Carbon::parse($existing->booking_date);
            $existingDuration = $existing->service?->duration ?? 60;
            $existingEnd = $existingStart->copy()->addMinutes($existingDuration);

            // Check if new booking overlaps with existing booking
            if ($bookingDate->lt($existingEnd) && $bookingEnd->gt($existingStart)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if a booking time is within the provider's availability.
     *
     * @param string $userId The service provider's user ID
     * @param Carbon $bookingDate The requested booking date/time
     * @param int $duration Duration in minutes
     * @return bool True if the time is available
     */
    public function isWithinAvailability(string $userId, Carbon $bookingDate, int $duration): bool
    {
        $dayOfWeek = $bookingDate->dayOfWeek; // 0 = Sunday, 6 = Saturday
        $bookingTime = $bookingDate->format('H:i:s');
        $bookingEndTime = $bookingDate->copy()->addMinutes($duration)->format('H:i:s');

        $availability = Availability::where('user_id', $userId)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_enabled', true)
            ->where('start_time', '<=', $bookingTime)
            ->where('end_time', '>=', $bookingEndTime)
            ->first();

        return $availability !== null;
    }

    /**
     * Get available time slots for a service on a specific date.
     *
     * @param Service $service The service to check
     * @param Carbon $date The date to check
     * @return array Array of available time slots
     */
    public function getAvailableSlots(Service $service, Carbon $date): array
    {
        $userId = $service->user_id;
        $duration = $service->duration;
        $bufferMinutes = $service->buffer_minutes ?? 0;
        $dayOfWeek = $date->dayOfWeek;

        // Get availability for this day
        $availability = Availability::where('user_id', $userId)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_enabled', true)
            ->first();

        if (!$availability) {
            return [];
        }

        $slots = [];
        $startTime = Carbon::parse($date->format('Y-m-d') . ' ' . $availability->start_time);
        $endTime = Carbon::parse($date->format('Y-m-d') . ' ' . $availability->end_time);

        // Get existing bookings for this user on this date
        $existingBookings = Booking::where('user_id', $userId)
            ->whereIn('status', ['pending', 'confirmed'])
            ->whereDate('booking_date', $date)
            ->with('service')
            ->get()
            ->map(function ($booking) {
                return [
                    'start' => Carbon::parse($booking->booking_date),
                    'end' => Carbon::parse($booking->booking_date)->addMinutes($booking->service->duration + ($booking->service->buffer_minutes ?? 0)),
                ];
            })
            ->toArray();

        // Generate slots
        $current = $startTime->copy();
        while ($current->copy()->addMinutes($duration)->lte($endTime)) {
            $slotEnd = $current->copy()->addMinutes($duration);
            
            // Check if slot conflicts with any existing booking
            $hasConflict = false;
            foreach ($existingBookings as $booking) {
                if ($current->lt($booking['end']) && $slotEnd->gt($booking['start'])) {
                    $hasConflict = true;
                    break;
                }
            }

            if (!$hasConflict && $current->gt(Carbon::now())) {
                $slots[] = [
                    'start' => $current->format('H:i'),
                    'end' => $slotEnd->format('H:i'),
                    'datetime' => $current->toIso8601String(),
                ];
            }

            $current->addMinutes(30); // 30-minute slot intervals
        }

        return $slots;
    }

    /**
     * Create a booking with all validations.
     *
     * @param array $data Booking data
     * @return array ['success' => bool, 'booking' => Booking|null, 'error' => string|null]
     */
    public function createBooking(array $data): array
    {
        $service = Service::findOrFail($data['service_id']);

        if (!$service->is_active) {
            return ['success' => false, 'booking' => null, 'error' => 'Service is inactive'];
        }

        $bookingDate = Carbon::parse($data['booking_date']);
        
        // Check if booking is in the past
        if ($bookingDate->lt(Carbon::now())) {
            return ['success' => false, 'booking' => null, 'error' => 'Cannot book in the past'];
        }

        // Check availability
        if (!$this->isWithinAvailability($service->user_id, $bookingDate, $service->duration)) {
            return ['success' => false, 'booking' => null, 'error' => 'Selected time is outside provider availability'];
        }

        // Check for conflicts
        if ($this->hasConflict($service->user_id, $bookingDate, $service->duration + ($service->buffer_minutes ?? 0))) {
            return ['success' => false, 'booking' => null, 'error' => 'This time slot is already booked'];
        }

        $booking = Booking::create([
            'service_id' => $service->id,
            'user_id' => $service->user_id,
            'client_name' => $data['client_name'],
            'client_email' => $data['client_email'],
            'client_timezone' => $data['client_timezone'] ?? 'UTC',
            'notes' => $data['notes'] ?? null,
            'booking_date' => $bookingDate,
            'status' => $data['status'] ?? 'pending',
            'amount' => $data['amount'] ?? $service->price,
            'currency' => $data['currency'] ?? 'usd',
            'payment_status' => 'pending',
        ]);

        return ['success' => true, 'booking' => $booking, 'error' => null];
    }

    /**
     * Cancel a booking with optional refund.
     *
     * @param Booking $booking The booking to cancel
     * @param string $reason Cancellation reason
     * @param bool $processRefund Whether to process a refund
     * @return array ['success' => bool, 'error' => string|null]
     */
    public function cancelBooking(Booking $booking, string $reason = '', bool $processRefund = false): array
    {
        if ($booking->status === 'cancelled') {
            return ['success' => false, 'error' => 'Booking is already cancelled'];
        }

        if ($booking->status === 'completed') {
            return ['success' => false, 'error' => 'Cannot cancel a completed booking'];
        }

        $booking->update([
            'status' => 'cancelled',
            'cancellation_reason' => $reason,
            'cancelled_at' => Carbon::now(),
        ]);

        // Refund logic would be handled by PaymentService
        if ($processRefund && $booking->payment_status === 'paid' && $booking->stripe_payment_intent_id) {
            // This would be handled by PaymentService
            return ['success' => true, 'error' => null, 'refund_pending' => true];
        }

        return ['success' => true, 'error' => null];
    }
}
