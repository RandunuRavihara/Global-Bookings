<?php

namespace App\Http\Controllers;

use App\Models\Advertisement;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AdvertisementController extends Controller
{
    /**
     * List user's advertisements
     */
    public function index()
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->canCreateAds()) {
            return response()->json(['error' => 'Upgrade to Pro or Business plan to create ads'], 403);
        }

        $ads = $user->advertisements()->latest()->get();

        return response()->json($ads);
    }

    /**
     * Show ad creation form
     */
    public function create()
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->canCreateAds()) {
            return redirect()->route('pricing')->with('error', 'Upgrade to create ads');
        }

        return Inertia::render('Ads/Create');
    }

    /**
     * Store a new advertisement
     */
    public function store(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->canCreateAds()) {
            return response()->json(['error' => 'Upgrade to Pro or Business plan to create ads'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'link_url' => 'nullable|url|max:500',
            'type' => 'required|in:banner,sidebar,featured',
            'starts_at' => 'nullable|date|after:now',
            'ends_at' => 'nullable|date|after:starts_at',
        ]);

        // Handle image upload
        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('advertisements', 'public');
        }

        $ad = Advertisement::create([
            'user_id' => $user->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'image_path' => $imagePath,
            'link_url' => $validated['link_url'] ?? null,
            'type' => $validated['type'],
            'status' => 'pending', // Needs approval
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Advertisement created and pending approval',
            'ad' => $ad,
        ]);
    }

    /**
     * Update an advertisement
     */
    public function update(Request $request, Advertisement $advertisement)
    {
        /** @var User $user */
        $user = Auth::user();

        if ($advertisement->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string|max:1000',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'link_url' => 'nullable|url|max:500',
            'type' => 'sometimes|in:banner,sidebar,featured',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after:starts_at',
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            // Delete old image
            if ($advertisement->image_path) {
                Storage::disk('public')->delete($advertisement->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('advertisements', 'public');
        }

        // Reset to pending if content changed
        if (isset($validated['title']) || isset($validated['description']) || isset($validated['image_path'])) {
            $validated['status'] = 'pending';
        }

        $advertisement->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Advertisement updated',
            'ad' => $advertisement->fresh(),
        ]);
    }

    /**
     * Delete an advertisement
     */
    public function destroy(Advertisement $advertisement)
    {
        /** @var User $user */
        $user = Auth::user();

        if ($advertisement->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Delete image
        if ($advertisement->image_path) {
            Storage::disk('public')->delete($advertisement->image_path);
        }

        $advertisement->delete();

        return response()->json([
            'success' => true,
            'message' => 'Advertisement deleted',
        ]);
    }

    /**
     * Get random active ads for display
     */
    public function getActiveAds(Request $request)
    {
        $type = $request->get('type', 'banner');
        $limit = $request->get('limit', 3);

        $ads = Advertisement::active()
            ->where('type', $type)
            ->inRandomOrder()
            ->limit($limit)
            ->get();

        // Record impressions
        foreach ($ads as $ad) {
            $ad->recordImpression();
        }

        return response()->json($ads);
    }

    /**
     * Record ad click
     */
    public function recordClick(Advertisement $advertisement)
    {
        $advertisement->recordClick();

        return response()->json(['success' => true]);
    }

    /**
     * Get ad statistics (for ad owner)
     */
    public function stats(Advertisement $advertisement)
    {
        /** @var User $user */
        $user = Auth::user();

        if ($advertisement->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return response()->json([
            'impressions' => $advertisement->impressions,
            'clicks' => $advertisement->clicks,
            'ctr' => $advertisement->ctr,
            'status' => $advertisement->status,
            'starts_at' => $advertisement->starts_at,
            'ends_at' => $advertisement->ends_at,
        ]);
    }
}
