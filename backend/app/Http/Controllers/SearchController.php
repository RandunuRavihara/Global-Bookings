<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SearchController extends Controller
{
    /**
     * Search page.
     */
    public function index(Request $request)
    {
        return Inertia::render('Search', [
            'query' => $request->query('q', ''),
            'category' => $request->query('category', ''),
            'results' => $this->performSearch($request),
        ]);
    }

    /**
     * API search endpoint.
     */
    public function search(Request $request): JsonResponse
    {
        return response()->json($this->performSearch($request));
    }

    /**
     * Perform the search across providers and services.
     */
    private function performSearch(Request $request): array
    {
        $query = $request->query('q', '');
        $category = $request->query('category', '');
        $type = $request->query('type', 'all'); // all, providers, services
        $sortBy = $request->query('sort', 'relevance'); // relevance, rating, price_low, price_high

        $results = ['providers' => [], 'services' => []];

        if (empty($query) && empty($category)) {
            // Return featured/popular results
            $results['providers'] = User::has('services')
                ->where('is_active', true)
                ->withCount('services')
                ->take(12)
                ->get()
                ->map(fn ($u) => $this->formatProvider($u))
                ->toArray();

            return $results;
        }

        // Search providers
        if ($type === 'all' || $type === 'providers') {
            $providerQuery = User::has('services')
                ->where('is_active', true)
                ->withCount('services');

            if ($query) {
                $providerQuery->search($query);
            }

            $results['providers'] = $providerQuery
                ->take(20)
                ->get()
                ->map(fn ($u) => $this->formatProvider($u))
                ->toArray();
        }

        // Search services
        if ($type === 'all' || $type === 'services') {
            $serviceQuery = Service::active()
                ->with('user:id,name,username,avatar_url,headline');

            if ($query) {
                $serviceQuery->search($query);
            }

            if ($category) {
                $serviceQuery->byCategory($category);
            }

            // Sorting
            match ($sortBy) {
                'price_low' => $serviceQuery->orderBy('price', 'asc'),
                'price_high' => $serviceQuery->orderBy('price', 'desc'),
                default => $serviceQuery->latest(),
            };

            $results['services'] = $serviceQuery
                ->take(20)
                ->get()
                ->map(fn ($s) => $this->formatService($s))
                ->toArray();
        }

        // Get available categories
        $results['categories'] = Service::active()
            ->whereNotNull('category')
            ->distinct()
            ->pluck('category')
            ->toArray();

        return $results;
    }

    private function formatProvider(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'headline' => $user->headline,
            'avatar_url' => $user->avatar_url,
            'services_count' => $user->services_count ?? 0,
            'average_rating' => $user->average_rating,
            'review_count' => $user->review_count,
        ];
    }

    private function formatService(Service $service): array
    {
        return [
            'id' => $service->id,
            'name' => $service->name,
            'description' => $service->description,
            'category' => $service->category,
            'duration' => $service->duration,
            'price' => $service->price,
            'location_type' => $service->location_type,
            'provider' => $service->user ? [
                'name' => $service->user->name,
                'username' => $service->user->username,
                'avatar_url' => $service->user->avatar_url,
            ] : null,
            'average_rating' => $service->average_rating,
            'review_count' => $service->review_count,
        ];
    }
}
