<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasUuids;

    public $incrementing = false;
    protected $keyType = 'string';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'username',
        'bio',
        'headline',
        'subheadline',
        'avatar_url',
        'cover_image_url',
        'skills',
        'theme_color',
        'social_links',
        'timezone',
        'is_active',
        // CV fields
        'full_name',
        'nid',
        'date_of_birth',
        'phone',
        'address',
        'city',
        'country',
        'profile_photo_path',
        'job_title',
        'education',
        'work_experience',
        'certifications',
        'languages',
        'summary',
        'cv_completed',
        // Subscription fields
        'subscription_tier',
        'cv_visible_until',
        'show_ads',
        // Admin & metadata
        'is_admin',
        'metadata',
        'locale',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'skills' => 'array',
            'social_links' => 'array',
            'is_active' => 'boolean',
            'date_of_birth' => 'date',
            'education' => 'array',
            'work_experience' => 'array',
            'certifications' => 'array',
            'languages' => 'array',
            'cv_completed' => 'boolean',
            'cv_visible_until' => 'datetime',
            'show_ads' => 'boolean',
            'is_admin' => 'boolean',
            'metadata' => 'array',
        ];
    }

    public function services()
    {
        return $this->hasMany(Service::class);
    }

    public function availabilities()
    {
        return $this->hasMany(Availability::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(UserSubscription::class);
    }

    public function activeSubscription()
    {
        return $this->hasOne(UserSubscription::class)
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('ends_at')->orWhere('ends_at', '>', now());
            })
            ->latest();
    }

    public function advertisements()
    {
        return $this->hasMany(Advertisement::class);
    }

    /**
     * Check if user has an active subscription
     */
    public function hasActiveSubscription(): bool
    {
        return $this->activeSubscription()->exists();
    }

    /**
     * Get current subscription plan
     */
    public function getCurrentPlan(): ?SubscriptionPlan
    {
        $subscription = $this->activeSubscription;
        return $subscription?->plan;
    }

    /**
     * Check if user is on free plan
     */
    public function isFreePlan(): bool
    {
        return $this->subscription_tier === 'free';
    }

    /**
     * Check if user is on pro plan
     */
    public function isProPlan(): bool
    {
        return str_starts_with($this->subscription_tier, 'pro');
    }

    /**
     * Check if user is on business plan
     */
    public function isBusinessPlan(): bool
    {
        return $this->subscription_tier === 'business';
    }

    /**
     * Check if user can create ads
     */
    public function canCreateAds(): bool
    {
        return $this->isProPlan() || $this->isBusinessPlan();
    }

    /**
     * Check if user should see ads
     */
    public function shouldSeeAds(): bool
    {
        return $this->show_ads && $this->isFreePlan();
    }

    /**
     * Check if CV is visible (within visibility period)
     */
    public function isCvVisible(): bool
    {
        if (!$this->cv_completed) {
            return false;
        }

        if (!$this->cv_visible_until) {
            return true;
        }

        return $this->cv_visible_until->isFuture();
    }

    /**
     * Extend CV visibility based on plan
     */
    public function extendCvVisibility(int $months): void
    {
        $baseDate = $this->cv_visible_until && $this->cv_visible_until->isFuture() 
            ? $this->cv_visible_until 
            : now();
        
        $this->cv_visible_until = $baseDate->addMonths($months);
        $this->save();
    }

    // --- Reviews ---
    public function reviews()
    {
        return $this->hasMany(Review::class, 'provider_id');
    }

    public function getAverageRatingAttribute(): ?float
    {
        $avg = $this->reviews()->visible()->avg('rating');
        return $avg ? round($avg, 1) : null;
    }

    public function getReviewCountAttribute(): int
    {
        return $this->reviews()->visible()->count();
    }

    // --- Analytics ---
    public function getMonthlyRevenue(): int
    {
        return (int) $this->bookings()
            ->whereBetween('booking_date', [now()->startOfMonth(), now()->endOfMonth()])
            ->where('payment_status', 'paid')
            ->sum('amount');
    }

    public function getTotalRevenue(): int
    {
        return (int) $this->bookings()
            ->where('payment_status', 'paid')
            ->sum('amount');
    }

    public function getBookingStats(): array
    {
        $bookings = $this->bookings();
        return [
            'total' => $bookings->count(),
            'confirmed' => (clone $bookings)->where('status', 'confirmed')->count(),
            'pending' => (clone $bookings)->where('status', 'pending')->count(),
            'cancelled' => (clone $bookings)->where('status', 'cancelled')->count(),
            'completed' => (clone $bookings)->where('status', 'completed')->count(),
            'monthly_revenue' => $this->getMonthlyRevenue(),
            'total_revenue' => $this->getTotalRevenue(),
        ];
    }

    // --- Search Scope ---
    public function scopeSearch($query, string $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
              ->orWhere('username', 'like', "%{$term}%")
              ->orWhere('headline', 'like', "%{$term}%")
              ->orWhere('bio', 'like', "%{$term}%");
        });
    }

    public function isAdmin(): bool
    {
        return (bool) $this->is_admin;
    }
}
