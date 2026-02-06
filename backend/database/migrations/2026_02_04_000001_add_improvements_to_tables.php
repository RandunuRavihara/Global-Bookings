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
        // Add timezone to users table
        Schema::table('users', function (Blueprint $table) {
            $table->string('timezone')->default('UTC')->after('social_links');
        });

        // Add buffer_minutes to services table
        Schema::table('services', function (Blueprint $table) {
            $table->integer('buffer_minutes')->default(0)->after('duration');
        });

        // Add cancellation and refund fields to bookings table
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('client_timezone')->default('UTC')->after('client_email');
            $table->text('cancellation_reason')->nullable()->after('payment_status');
            $table->timestamp('cancelled_at')->nullable()->after('cancellation_reason');
            $table->integer('refund_amount')->nullable()->after('cancelled_at');
            $table->timestamp('refunded_at')->nullable()->after('refund_amount');
            $table->timestamp('reminder_sent_at')->nullable()->after('refunded_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('timezone');
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('buffer_minutes');
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'client_timezone',
                'cancellation_reason',
                'cancelled_at',
                'refund_amount',
                'refunded_at',
                'reminder_sent_at',
            ]);
        });
    }
};
