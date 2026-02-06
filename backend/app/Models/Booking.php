<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory, HasUuids;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'service_id',
        'user_id',
        'client_name',
        'client_email',
        'client_timezone',
        'notes',
        'booking_date',
        'status',
        'amount',
        'currency',
        'payment_status',
        'stripe_session_id',
        'stripe_payment_intent_id',
        'cancellation_reason',
        'cancelled_at',
        'refund_amount',
        'refunded_at',
        'reminder_sent_at',
    ];

    protected $casts = [
        'booking_date' => 'datetime',
        'cancelled_at' => 'datetime',
        'refunded_at' => 'datetime',
        'reminder_sent_at' => 'datetime',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
