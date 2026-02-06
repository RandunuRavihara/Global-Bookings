<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Booking extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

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
        'start_time',
        'end_time',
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
        'metadata',
    ];

    protected $casts = [
        'booking_date' => 'datetime',
        'cancelled_at' => 'datetime',
        'refunded_at' => 'datetime',
        'reminder_sent_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function review()
    {
        return $this->hasOne(Review::class);
    }

    // --- Scopes ---
    public function scopeUpcoming($query)
    {
        return $query->where('booking_date', '>=', now())
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('booking_date');
    }

    public function scopePast($query)
    {
        return $query->where('booking_date', '<', now())
            ->orderByDesc('booking_date');
    }

    public function scopeForClient($query, string $email)
    {
        return $query->where('client_email', $email);
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    // --- Status Helpers ---
    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isConfirmed(): bool
    {
        return $this->status === 'confirmed';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    public function isCompleted(): bool
    {
        return $this->status === 'completed';
    }

    public function isPaid(): bool
    {
        return $this->payment_status === 'paid';
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, ['pending', 'confirmed'])
            && $this->booking_date->isFuture();
    }

    public function canBeRescheduled(): bool
    {
        return $this->canBeCancelled();
    }
}
