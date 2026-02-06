<?php

namespace App\Jobs;

use App\Mail\BookingReminder;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendBookingReminders implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * The number of hours before the booking to send reminders.
     */
    protected int $hoursBeforeBooking;

    /**
     * Create a new job instance.
     */
    public function __construct(int $hoursBeforeBooking = 24)
    {
        $this->hoursBeforeBooking = $hoursBeforeBooking;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $reminderTime = Carbon::now()->addHours($this->hoursBeforeBooking);
        $windowStart = $reminderTime->copy()->subMinutes(30);
        $windowEnd = $reminderTime->copy()->addMinutes(30);

        $bookings = Booking::where('status', 'confirmed')
            ->whereBetween('booking_date', [$windowStart, $windowEnd])
            ->whereNull('reminder_sent_at')
            ->with(['service', 'user'])
            ->get();

        foreach ($bookings as $booking) {
            try {
                // Send reminder to client
                Mail::to($booking->client_email)->queue(new BookingReminder($booking));
                
                // Send reminder to service provider
                if ($booking->user?->email) {
                    Mail::to($booking->user->email)->queue(new BookingReminder($booking, true));
                }

                $booking->update(['reminder_sent_at' => Carbon::now()]);
            } catch (\Exception $e) {
                Log::error('Failed to send booking reminder', [
                    'booking_id' => $booking->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}
