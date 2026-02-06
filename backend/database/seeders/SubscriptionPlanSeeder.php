<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SubscriptionPlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $plans = [
            [
                'id' => Str::uuid(),
                'name' => 'free',
                'display_name' => 'Free',
                'description' => 'Perfect for individuals getting started. Create your CV and get 1 month visibility.',
                'price_monthly' => 0,
                'price_yearly' => 0,
                'cv_visibility_months' => 1,
                'has_ads' => true,
                'can_create_ads' => false,
                'custom_branding' => false,
                'priority_support' => false,
                'premium_cv_templates' => false,
                'contact_feature' => false,
                'max_users' => 1,
                'type' => 'individual',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => Str::uuid(),
                'name' => 'pro_monthly',
                'display_name' => 'Pro (Monthly)',
                'description' => 'For professionals and small teams. 6 months visibility with premium features.',
                'price_monthly' => 999, // $9.99
                'price_yearly' => 0,
                'cv_visibility_months' => 6,
                'has_ads' => false,
                'can_create_ads' => true,
                'custom_branding' => true,
                'priority_support' => true,
                'premium_cv_templates' => true,
                'contact_feature' => true,
                'max_users' => 5,
                'type' => 'group',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => Str::uuid(),
                'name' => 'pro_yearly',
                'display_name' => 'Pro (Yearly)',
                'description' => 'For professionals and small teams. 12 months visibility with premium features.',
                'price_monthly' => 0,
                'price_yearly' => 9999, // $99.99/year (save 2 months)
                'cv_visibility_months' => 12,
                'has_ads' => false,
                'can_create_ads' => true,
                'custom_branding' => true,
                'priority_support' => true,
                'premium_cv_templates' => true,
                'contact_feature' => true,
                'max_users' => 5,
                'type' => 'group',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => Str::uuid(),
                'name' => 'business',
                'display_name' => 'Business',
                'description' => 'For businesses and organizations. All Pro features plus custom ads and unlimited users.',
                'price_monthly' => 4999, // $49.99
                'price_yearly' => 49999, // $499.99/year
                'cv_visibility_months' => 12,
                'has_ads' => false,
                'can_create_ads' => true,
                'custom_branding' => true,
                'priority_support' => true,
                'premium_cv_templates' => true,
                'contact_feature' => true,
                'max_users' => -1, // unlimited
                'type' => 'business',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('subscription_plans')->insert($plans);
    }
}
