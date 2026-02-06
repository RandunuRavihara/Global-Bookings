<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubscriptionPlan extends Model
{
    use HasFactory, HasUuids;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'name',
        'display_name',
        'description',
        'price_monthly',
        'price_yearly',
        'cv_visibility_months',
        'has_ads',
        'can_create_ads',
        'custom_branding',
        'priority_support',
        'premium_cv_templates',
        'contact_feature',
        'max_users',
        'type',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price_monthly' => 'integer',
            'price_yearly' => 'integer',
            'cv_visibility_months' => 'integer',
            'has_ads' => 'boolean',
            'can_create_ads' => 'boolean',
            'custom_branding' => 'boolean',
            'priority_support' => 'boolean',
            'premium_cv_templates' => 'boolean',
            'contact_feature' => 'boolean',
            'max_users' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function subscriptions()
    {
        return $this->hasMany(UserSubscription::class, 'plan_id');
    }

    /**
     * Get formatted monthly price
     */
    public function getFormattedMonthlyPriceAttribute(): string
    {
        return '$' . number_format($this->price_monthly / 100, 2);
    }

    /**
     * Get formatted yearly price
     */
    public function getFormattedYearlyPriceAttribute(): string
    {
        return '$' . number_format($this->price_yearly / 100, 2);
    }

    /**
     * Check if plan is free
     */
    public function isFree(): bool
    {
        return $this->name === 'free';
    }

    /**
     * Check if plan is pro
     */
    public function isPro(): bool
    {
        return str_starts_with($this->name, 'pro');
    }

    /**
     * Check if plan is business
     */
    public function isBusiness(): bool
    {
        return $this->name === 'business';
    }
}
