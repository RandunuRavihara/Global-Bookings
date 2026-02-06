<?php

use App\Jobs\SendBookingReminders;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Schedule booking reminders
Schedule::job(new SendBookingReminders(24))->hourly()->name('send-booking-reminders-24h');
Schedule::job(new SendBookingReminders(1))->everyFifteenMinutes()->name('send-booking-reminders-1h');
