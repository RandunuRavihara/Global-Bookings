<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Review;
use App\Models\Service;
use App\Models\User;
use App\Models\UserSubscription;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    /**
     * Admin dashboard with platform-wide analytics.
     */
    public function dashboard()
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => $this->getPlatformStats(),
            'recentBookings' => $this->getRecentBookings(),
            'revenueChart' => $this->getRevenueChart(),
            'topProviders' => $this->getTopProviders(),
        ]);
    }

    /**
     * Platform-wide statistics.
     */
    private function getPlatformStats(): array
    {
        return [
            'total_users' => User::count(),
            'active_users' => User::where('is_active', true)->count(),
            'total_providers' => User::has('services')->count(),
            'total_services' => Service::count(),
            'active_services' => Service::where('is_active', true)->count(),
            'total_bookings' => Booking::count(),
            'bookings_this_month' => Booking::whereBetween('created_at', [
                now()->startOfMonth(), now()->endOfMonth()
            ])->count(),
            'total_revenue' => Booking::where('payment_status', 'paid')->sum('amount'),
            'revenue_this_month' => Booking::where('payment_status', 'paid')
                ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
                ->sum('amount'),
            'active_subscriptions' => UserSubscription::where('status', 'active')->count(),
            'pending_bookings' => Booking::where('status', 'pending')->count(),
            'average_rating' => round(Review::visible()->avg('rating') ?? 0, 1),
        ];
    }

    /**
     * Recent bookings for admin overview.
     */
    private function getRecentBookings(): array
    {
        return Booking::with(['service', 'user'])
            ->latest()
            ->take(10)
            ->get()
            ->map(fn ($b) => [
                'id' => $b->id,
                'client_name' => $b->client_name,
                'service_name' => $b->service?->name,
                'provider_name' => $b->user?->name,
                'booking_date' => $b->booking_date?->format('M d, Y H:i'),
                'status' => $b->status,
                'payment_status' => $b->payment_status,
                'amount' => $b->amount,
            ])
            ->toArray();
    }

    /**
     * Revenue data for chart (last 6 months).
     */
    private function getRevenueChart(): array
    {
        $months = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $months[] = [
                'month' => $date->format('M Y'),
                'revenue' => Booking::where('payment_status', 'paid')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->sum('amount'),
                'bookings' => Booking::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count(),
            ];
        }
        return $months;
    }

    /**
     * Top service providers by revenue.
     */
    private function getTopProviders(): array
    {
        return User::has('bookings')
            ->withCount('bookings')
            ->withCount('services')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'avatar_url' => $user->avatar_url,
                    'bookings_count' => $user->bookings_count,
                    'services_count' => $user->services_count,
                    'revenue' => $user->bookings()->where('payment_status', 'paid')->sum('amount'),
                ];
            })
            ->sortByDesc('revenue')
            ->take(10)
            ->values()
            ->toArray();
    }

    /**
     * User management list.
     */
    public function users(Request $request): JsonResponse
    {
        $query = User::query()
            ->withCount(['bookings', 'services'])
            ->with('activeSubscription.plan');

        if ($search = $request->query('search')) {
            $query->search($search);
        }

        if ($role = $request->query('role')) {
            match ($role) {
                'admin' => $query->where('is_admin', true),
                'provider' => $query->has('services'),
                'client' => $query->doesntHave('services'),
                default => null,
            };
        }

        $users = $query->latest()->paginate(20);

        return response()->json($users);
    }

    /**
     * Toggle user admin status.
     */
    public function toggleAdmin(User $user): JsonResponse
    {
        $user->update(['is_admin' => !$user->is_admin]);

        return response()->json([
            'success' => true,
            'is_admin' => $user->is_admin,
        ]);
    }

    /**
     * Toggle user active status.
     */
    public function toggleActive(User $user): JsonResponse
    {
        $user->update(['is_active' => !$user->is_active]);

        return response()->json([
            'success' => true,
            'is_active' => $user->is_active,
        ]);
    }

    /**
     * Platform bookings overview.
     */
    public function bookings(Request $request): JsonResponse
    {
        $query = Booking::with(['service', 'user']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($from = $request->query('from_date')) {
            $query->whereDate('booking_date', '>=', $from);
        }

        if ($to = $request->query('to_date')) {
            $query->whereDate('booking_date', '<=', $to);
        }

        $bookings = $query->latest()->paginate(20);

        return response()->json($bookings);
    }
}
