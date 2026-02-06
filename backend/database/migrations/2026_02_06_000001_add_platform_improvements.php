<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add admin flag and metadata to users
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_admin')->default(false)->after('is_active');
            $table->json('metadata')->nullable()->after('show_ads');
            $table->string('locale', 10)->default('en')->after('timezone');
        });

        // Add metadata, soft deletes, category, and search optimization to services
        Schema::table('services', function (Blueprint $table) {
            $table->string('category')->nullable()->after('description');
            $table->string('location_type')->default('online')->after('category'); // online, in-person, hybrid
            $table->string('location')->nullable()->after('location_type');
            $table->integer('max_attendees')->default(1)->after('buffer_minutes');
            $table->json('metadata')->nullable()->after('is_active');
            $table->softDeletes();
            $table->index(['user_id', 'is_active']);
            $table->index('category');
        });

        // Add metadata, soft deletes, and indexes to bookings
        Schema::table('bookings', function (Blueprint $table) {
            $table->json('metadata')->nullable()->after('reminder_sent_at');
            $table->string('start_time', 5)->nullable()->after('booking_date');
            $table->string('end_time', 5)->nullable()->after('start_time');
            $table->softDeletes();
            $table->index(['user_id', 'status', 'booking_date']);
            $table->index(['client_email', 'status']);
            $table->index('booking_date');
        });

        // Create reviews table
        Schema::create('reviews', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('booking_id');
            $table->uuid('service_id');
            $table->uuid('provider_id'); // The service provider being reviewed
            $table->string('client_name');
            $table->string('client_email');
            $table->tinyInteger('rating'); // 1-5
            $table->text('comment')->nullable();
            $table->boolean('is_visible')->default(true);
            $table->timestamps();

            $table->foreign('booking_id')->references('id')->on('bookings')->onDelete('cascade');
            $table->foreign('service_id')->references('id')->on('services')->onDelete('cascade');
            $table->foreign('provider_id')->references('id')->on('users')->onDelete('cascade');
            $table->index(['provider_id', 'is_visible']);
            $table->index(['service_id', 'is_visible']);
            $table->unique('booking_id'); // One review per booking
        });

        // Create notifications table for reminders and system notifications
        Schema::create('notifications_log', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id')->nullable();
            $table->string('type'); // booking_reminder, booking_confirmed, review_request, etc.
            $table->string('channel')->default('email'); // email, sms, push
            $table->string('recipient');
            $table->string('subject')->nullable();
            $table->text('body')->nullable();
            $table->string('status')->default('pending'); // pending, sent, failed
            $table->json('metadata')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->index(['user_id', 'type']);
            $table->index('status');
        });

        // Add indexes to availability table
        Schema::table('availability', function (Blueprint $table) {
            $table->index(['user_id', 'day_of_week', 'is_enabled']);
        });

        // Add soft deletes and indexes to advertisements
        Schema::table('advertisements', function (Blueprint $table) {
            $table->softDeletes();
            $table->index(['status', 'type']);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['is_admin', 'metadata', 'locale']);
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropIndex(['user_id', 'is_active']);
            $table->dropIndex(['category']);
            $table->dropColumn(['category', 'location_type', 'location', 'max_attendees', 'metadata']);
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropIndex(['user_id', 'status', 'booking_date']);
            $table->dropIndex(['client_email', 'status']);
            $table->dropIndex(['booking_date']);
            $table->dropColumn(['metadata', 'start_time', 'end_time']);
        });

        Schema::dropIfExists('reviews');
        Schema::dropIfExists('notifications_log');

        Schema::table('availability', function (Blueprint $table) {
            $table->dropIndex(['user_id', 'day_of_week', 'is_enabled']);
        });

        Schema::table('advertisements', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropIndex(['status', 'type']);
        });
    }
};
