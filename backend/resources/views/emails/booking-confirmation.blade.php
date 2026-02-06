<p>Hi {{ $booking->client_name }},</p>
<p>Your booking is confirmed.</p>
<ul>
    <li>Service: {{ $booking->service?->name }}</li>
    <li>Date/Time: {{ $booking->booking_date }}</li>
    <li>Amount: {{ number_format($booking->amount / 100, 2) }} {{ strtoupper($booking->currency ?? 'usd') }}</li>
    <li>Status: {{ $booking->status }}</li>
</ul>
<p>Thank you,<br>{{ config('app.name') }}</p>
