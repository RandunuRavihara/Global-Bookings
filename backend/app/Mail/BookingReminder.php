<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class BookingReminder extends Mailable
{
    use Queueable, SerializesModels;

    public Booking $booking;
    public bool $isProvider;

    /**
     * Create a new message instance.
     */
    public function __construct(Booking $booking, bool $isProvider = false)
    {
        $this->booking = $booking->load(['service', 'user']);
        $this->isProvider = $isProvider;
    }

    /**
     * Build the message.
     */
    public function build(): self
    {
        $subject = $this->isProvider 
            ? 'Upcoming appointment reminder' 
            : 'Reminder: Your upcoming booking';

        return $this
            ->subject($subject)
            ->view('emails.booking-reminder')
            ->with([
                'booking' => $this->booking,
                'isProvider' => $this->isProvider,
            ]);
    }
}
