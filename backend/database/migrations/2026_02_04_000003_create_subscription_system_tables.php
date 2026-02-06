<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Subscription plans table
        Schema::create('subscription_plans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name'); // free, pro, business
            $table->string('display_name'); // Free, Pro, Business
            $table->text('description')->nullable();
            $table->integer('price_monthly')->default(0); // in cents
            $table->integer('price_yearly')->default(0); // in cents
            $table->integer('cv_visibility_months')->default(1); // 1, 6, or 12 months
            $table->boolean('has_ads')->default(true); // show ads to user
            $table->boolean('can_create_ads')->default(false); // can create their own ads
            $table->boolean('custom_branding')->default(false);
            $table->boolean('priority_support')->default(false);
            $table->boolean('premium_cv_templates')->default(false);
            $table->boolean('contact_feature')->default(false); // premium contact
            $table->integer('max_users')->default(1); // 1 for individual, more for groups
            $table->string('type')->default('individual'); // individual, group, business
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // User subscriptions
        Schema::create('user_subscriptions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->uuid('plan_id');
            $table->string('stripe_subscription_id')->nullable();
            $table->string('stripe_customer_id')->nullable();
            $table->string('status')->default('active'); // active, cancelled, expired, trial
            $table->string('billing_cycle')->default('monthly'); // monthly, yearly
            $table->timestamp('starts_at');
            $table->timestamp('ends_at')->nullable();
            $table->timestamp('trial_ends_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('plan_id')->references('id')->on('subscription_plans')->onDelete('cascade');
        });

        // Advertisements table
        Schema::create('advertisements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id'); // who created the ad
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('image_path')->nullable();
            $table->string('link_url')->nullable();
            $table->string('type')->default('banner'); // banner, sidebar, featured
            $table->string('status')->default('pending'); // pending, approved, rejected, active, expired
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->integer('impressions')->default(0);
            $table->integer('clicks')->default(0);
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        // Add subscription fields to users table
        Schema::table('users', function (Blueprint $table) {
            $table->string('subscription_tier')->default('free')->after('cv_completed'); // free, pro, business
            $table->timestamp('cv_visible_until')->nullable()->after('subscription_tier');
            $table->boolean('show_ads')->default(true)->after('cv_visible_until');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['subscription_tier', 'cv_visible_until', 'show_ads']);
        });

        Schema::dropIfExists('advertisements');
        Schema::dropIfExists('user_subscriptions');
        Schema::dropIfExists('subscription_plans');
    }
};
