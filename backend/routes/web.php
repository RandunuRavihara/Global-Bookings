<?php

use App\Http\Controllers\{AdminController, AdvertisementController, AvailabilityController, BookingController, ClientPortalController, CvProfileController, PaymentController, ReviewController, SearchController, ServiceController, SubscriptionController, UserProfileController};
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Cache\RateLimiting\Limit;
use Inertia\Inertia;

// Configure rate limiters
RateLimiter::for('bookings', function (Request $request) {
    return Limit::perMinute(10)->by($request->ip());
});

RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});

Route::get('/', fn () => Inertia::render('Landing'))->name('landing');

// Search & Discovery (public)
Route::get('/search', [SearchController::class, 'index'])->name('search');
Route::get('/api/search', [SearchController::class, 'search']);

// Pricing page (public)
Route::get('/pricing', [SubscriptionController::class, 'index'])->name('pricing');

// Client Portal (public - email-based authentication)
Route::get('/my-bookings', [ClientPortalController::class, 'index'])->name('client.portal');
Route::post('/api/client/lookup', [ClientPortalController::class, 'lookup']);
Route::post('/api/client/bookings/{booking}/cancel', [ClientPortalController::class, 'cancel']);
Route::post('/api/client/bookings/{booking}/reschedule', [ClientPortalController::class, 'reschedule']);

// Reviews (public)
Route::get('/api/reviews/provider/{providerId}', [ReviewController::class, 'forProvider']);
Route::get('/api/reviews/service/{serviceId}', [ReviewController::class, 'forService']);
Route::post('/api/reviews', [ReviewController::class, 'store']);

// Public advertisements API
Route::get('/api/ads', [AdvertisementController::class, 'getActiveAds']);
Route::post('/api/ads/{advertisement}/click', [AdvertisementController::class, 'recordClick']);

Route::get('/p/{username}', function (Request $request, string $username) {
    $user = User::where('username', $username)->with(['services' => fn($q) => $q->where('is_active', true)])->firstOrFail();
    if ($request->wantsJson()) {
        return response()->json($user->only([
            'id', 'username', 'name', 'bio', 'headline', 'subheadline', 'avatar_url', 'cover_image_url', 'skills', 'theme_color', 'social_links', 'timezone',
        ]));
    }

    return Inertia::render('PublicProfile', [
        'user' => $user->only(['id', 'name', 'username', 'headline', 'bio', 'avatar_url', 'theme_color', 'timezone']),
        'services' => $user->services,
    ]);
});

Route::get('/book/{user}', function (User $user) {
    $user->load(['services' => fn($q) => $q->where('is_active', true), 'availabilities']);
    return Inertia::render('Booking', [
        'publicUser' => $user->only(['id', 'name', 'username', 'headline', 'avatar_url', 'theme_color', 'timezone']),
        'services' => $user->services,
        'availability' => $user->availabilities,
    ]);
});

// Public CV profile route
Route::get('/cv/{username}', [CvProfileController::class, 'publicView'])->name('cv.public');

// Public booking endpoints with rate limiting
Route::middleware('throttle:bookings')->group(function () {
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::post('/bookings/checkout', [PaymentController::class, 'createBookingCheckout']);
});

// Available slots endpoint (public)
Route::get('/api/services/{service}/slots', [BookingController::class, 'availableSlots']);

// Stripe webhook (no CSRF, no rate limiting)
Route::post('/stripe/webhook', [PaymentController::class, 'webhook'])->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class]);

Route::get('/checkout/success', fn () => Inertia::render('Landing', ['flash' => ['success' => 'Payment successful']]))->name('checkout.success');
Route::get('/checkout/cancel', fn () => Inertia::render('Landing', ['flash' => ['error' => 'Payment cancelled']]))->name('checkout.cancel');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', fn () => Inertia::render('Dashboard'))->name('dashboard');
    Route::get('/services', function () {
        $user = Auth::user();
        $services = [];
        /** @var \App\Models\User|null $user */
        if ($user instanceof \App\Models\User) {
            $services = $user->services()->get();
        }

        return Inertia::render('Services', [
            'services' => $services,
        ]);
    })->name('services');
    Route::get('/profile-builder', function () {
        $user = Auth::user();
        return Inertia::render('ProfileBuilder', [
            'user' => $user,
        ]);
    })->name('profile.builder');

    // CV Profile routes
    Route::get('/cv/edit', [CvProfileController::class, 'edit'])->name('cv.edit');
    Route::get('/cv/view', [CvProfileController::class, 'show'])->name('cv.view');
    Route::put('/cv/profile', [CvProfileController::class, 'update'])->name('cv.update');
    Route::post('/cv/photo', [CvProfileController::class, 'uploadPhoto'])->name('cv.photo');
    Route::get('/cv/download', [CvProfileController::class, 'downloadPdf'])->name('cv.download');

    // API routes with rate limiting
    Route::middleware('throttle:api')->group(function () {
        Route::get('/api/services', [ServiceController::class, 'index']);
        Route::post('/api/services', [ServiceController::class, 'store']);
        Route::patch('/api/services/{service}', [ServiceController::class, 'update']);
        Route::delete('/api/services/{service}', [ServiceController::class, 'destroy']);

        Route::get('/api/availability', [AvailabilityController::class, 'index']);
        Route::post('/api/availability', [AvailabilityController::class, 'store']);
        Route::patch('/api/availability/{availability}', [AvailabilityController::class, 'update']);
        Route::delete('/api/availability/{availability}', [AvailabilityController::class, 'destroy']);

        Route::get('/api/bookings', [BookingController::class, 'index']);
        Route::patch('/api/bookings/{booking}/status', [BookingController::class, 'updateStatus']);
        Route::post('/api/bookings/{booking}/cancel', [BookingController::class, 'cancel']);

        Route::patch('/api/users/{user}', [UserProfileController::class, 'update']);

        Route::post('/subscriptions/checkout', [PaymentController::class, 'createSubscriptionCheckout']);
    });

    // Subscription management routes
    Route::prefix('subscription')->group(function () {
        Route::post('/checkout', [SubscriptionController::class, 'checkout'])->name('subscription.checkout');
        Route::get('/success', [SubscriptionController::class, 'success'])->name('subscription.success');
        Route::post('/activate-free', [SubscriptionController::class, 'activateFreePlan'])->name('subscription.activate-free');
        Route::post('/cancel', [SubscriptionController::class, 'cancel'])->name('subscription.cancel');
        Route::get('/status', [SubscriptionController::class, 'status'])->name('subscription.status');
    });

    // Advertisement management routes (Pro/Business only)
    Route::prefix('ads')->group(function () {
        Route::get('/', [AdvertisementController::class, 'index'])->name('ads.index');
        Route::get('/create', [AdvertisementController::class, 'create'])->name('ads.create');
        Route::post('/', [AdvertisementController::class, 'store'])->name('ads.store');
        Route::put('/{advertisement}', [AdvertisementController::class, 'update'])->name('ads.update');
        Route::delete('/{advertisement}', [AdvertisementController::class, 'destroy'])->name('ads.destroy');
        Route::get('/{advertisement}/stats', [AdvertisementController::class, 'stats'])->name('ads.stats');
    });
});

// Admin Routes
Route::middleware(['auth', 'verified', \App\Http\Middleware\EnsureIsAdmin::class])->prefix('admin')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/api/users', [AdminController::class, 'users'])->name('admin.users');
    Route::post('/api/users/{user}/toggle-admin', [AdminController::class, 'toggleAdmin'])->name('admin.toggle-admin');
    Route::post('/api/users/{user}/toggle-active', [AdminController::class, 'toggleActive'])->name('admin.toggle-active');
    Route::get('/api/bookings', [AdminController::class, 'bookings'])->name('admin.bookings');
});

require __DIR__.'/auth.php';
