<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserProfileController extends Controller
{
    public function showPublic(string $username): JsonResponse
    {
        $user = User::where('username', $username)->firstOrFail();

        return response()->json($user->only([
            'id', 'username', 'name', 'bio', 'headline', 'subheadline', 'avatar_url', 'cover_image_url', 'skills', 'theme_color', 'social_links',
        ]));
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $this->authorize('update', $user);

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'username' => 'sometimes|string|max:255|unique:users,username,' . $user->id,
            'bio' => 'nullable|string',
            'headline' => 'nullable|string',
            'subheadline' => 'nullable|string',
            'avatar_url' => 'nullable|string',
            'cover_image_url' => 'nullable|string',
            'skills' => 'nullable|array',
            'theme_color' => 'nullable|string',
            'social_links' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $user->update($data);

        return response()->json($user);
    }
}
