<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class BookingConfirmation extends Mailable
{
    use Queueable, SerializesModels;

    public Booking $booking;

    public function __construct(Booking $booking)
    {
        $this->booking = $booking->load(['service', 'user']);
    }

    public function build(): self
    {
        return $this
            ->subject('Your booking is confirmed')
            ->view('emails.booking-confirmation')
            ->with([
                'booking' => $this->booking,
            ]);
    }
}
