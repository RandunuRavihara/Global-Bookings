<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Booking Reminder</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
        .booking-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { font-weight: bold; color: #6b7280; }
        .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>⏰ Appointment Reminder</h1>
        </div>
        <div class="content">
            @if($isProvider)
                <p>Hi {{ $booking->user->name }},</p>
                <p>This is a reminder that you have an upcoming appointment:</p>
            @else
                <p>Hi {{ $booking->client_name }},</p>
                <p>This is a friendly reminder about your upcoming booking:</p>
            @endif

            <div class="booking-details">
                <div class="detail-row">
                    <span class="detail-label">Service</span>
                    <span>{{ $booking->service->name }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Date & Time</span>
                    <span>{{ $booking->booking_date->format('l, F j, Y \a\t g:i A') }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Duration</span>
                    <span>{{ $booking->service->duration }} minutes</span>
                </div>
                @if($isProvider)
                <div class="detail-row">
                    <span class="detail-label">Client</span>
                    <span>{{ $booking->client_name }} ({{ $booking->client_email }})</span>
                </div>
                @else
                <div class="detail-row">
                    <span class="detail-label">With</span>
                    <span>{{ $booking->user->name }}</span>
                </div>
                @endif
                @if($booking->notes)
                <div class="detail-row">
                    <span class="detail-label">Notes</span>
                    <span>{{ $booking->notes }}</span>
                </div>
                @endif
            </div>

            <p>Please make sure to be available at the scheduled time.</p>
        </div>
        <div class="footer">
            <p>This is an automated reminder from Global Bookings.</p>
        </div>
    </div>
</body>
</html>
