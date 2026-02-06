<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class BookingCancelled extends Mailable
{
    use Queueable, SerializesModels;

    public Booking $booking;
    public bool $isProvider;
    public bool $hasRefund;

    /**
     * Create a new message instance.
     */
    public function __construct(Booking $booking, bool $isProvider = false, bool $hasRefund = false)
    {
        $this->booking = $booking->load(['service', 'user']);
        $this->isProvider = $isProvider;
        $this->hasRefund = $hasRefund;
    }

    /**
     * Build the message.
     */
    public function build(): self
    {
        $subject = $this->isProvider
            ? 'Booking cancelled by client'
            : 'Your booking has been cancelled';

        return $this
            ->subject($subject)
            ->view('emails.booking-cancelled')
            ->with([
                'booking' => $this->booking,
                'isProvider' => $this->isProvider,
                'hasRefund' => $this->hasRefund,
            ]);
    }
}
