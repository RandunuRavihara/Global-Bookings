<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Booking Cancelled</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
        .booking-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { font-weight: bold; color: #6b7280; }
        .refund-notice { background: #d1fae5; border: 1px solid #10b981; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>❌ Booking Cancelled</h1>
        </div>
        <div class="content">
            @if($isProvider)
                <p>Hi {{ $booking->user->name }},</p>
                <p>A booking has been cancelled:</p>
            @else
                <p>Hi {{ $booking->client_name }},</p>
                <p>Your booking has been cancelled as requested.</p>
            @endif

            <div class="booking-details">
                <div class="detail-row">
                    <span class="detail-label">Service</span>
                    <span>{{ $booking->service->name }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Originally Scheduled</span>
                    <span>{{ $booking->booking_date->format('l, F j, Y \a\t g:i A') }}</span>
                </div>
                @if($isProvider)
                <div class="detail-row">
                    <span class="detail-label">Client</span>
                    <span>{{ $booking->client_name }} ({{ $booking->client_email }})</span>
                </div>
                @endif
                @if($booking->cancellation_reason)
                <div class="detail-row">
                    <span class="detail-label">Reason</span>
                    <span>{{ $booking->cancellation_reason }}</span>
                </div>
                @endif
            </div>

            @if($hasRefund && !$isProvider)
            <div class="refund-notice">
                <strong>💰 Refund Processing</strong>
                <p>A refund of ${{ number_format($booking->refund_amount / 100, 2) }} is being processed. It may take 5-10 business days to appear in your account.</p>
            </div>
            @endif

            @if(!$isProvider)
                <p>If you'd like to book again, please visit our website.</p>
            @endif
        </div>
        <div class="footer">
            <p>This is an automated notification from Global Bookings.</p>
        </div>
    </div>
</body>
</html>
