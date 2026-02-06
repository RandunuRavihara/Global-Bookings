<?php

namespace App\Providers;

use App\Models\Availability;
use App\Models\Booking;
use App\Models\Service;
use App\Policies\AvailabilityPolicy;
use App\Policies\BookingPolicy;
use App\Policies\ServicePolicy;
use App\Services\BookingService;
use App\Services\PaymentService;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(BookingService::class, fn () => new BookingService());
        $this->app->singleton(PaymentService::class, fn () => new PaymentService());
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Register policies
        Gate::policy(Booking::class, BookingPolicy::class);
        Gate::policy(Service::class, ServicePolicy::class);
        Gate::policy(Availability::class, AvailabilityPolicy::class);
    }
}
