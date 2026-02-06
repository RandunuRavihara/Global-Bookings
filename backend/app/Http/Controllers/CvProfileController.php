<?php

namespace App\Http\Controllers;

use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class CvProfileController extends Controller
{
    /**
     * Show the CV profile form.
     */
    public function edit()
    {
        $user = Auth::user();
        
        return Inertia::render('Profile/CvEdit', [
            'user' => $user,
        ]);
    }

    /**
     * Show the CV profile view.
     */
    public function show()
    {
        $user = Auth::user();
        
        return Inertia::render('Profile/CvView', [
            'user' => $user,
        ]);
    }

    /**
     * Update the CV profile.
     */
    public function update(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'nid' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date|before:today',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'job_title' => 'nullable|string|max:255',
            'summary' => 'nullable|string|max:2000',
            'skills' => 'nullable|array',
            'skills.*' => 'string|max:100',
            'education' => 'nullable|array',
            'education.*.institution' => 'required_with:education|string|max:255',
            'education.*.degree' => 'required_with:education|string|max:255',
            'education.*.field' => 'nullable|string|max:255',
            'education.*.start_year' => 'nullable|integer|min:1950|max:2030',
            'education.*.end_year' => 'nullable|integer|min:1950|max:2030',
            'work_experience' => 'nullable|array',
            'work_experience.*.company' => 'required_with:work_experience|string|max:255',
            'work_experience.*.position' => 'required_with:work_experience|string|max:255',
            'work_experience.*.description' => 'nullable|string|max:1000',
            'work_experience.*.start_date' => 'nullable|date',
            'work_experience.*.end_date' => 'nullable|date',
            'work_experience.*.is_current' => 'nullable|boolean',
            'certifications' => 'nullable|array',
            'certifications.*.name' => 'required_with:certifications|string|max:255',
            'certifications.*.issuer' => 'nullable|string|max:255',
            'certifications.*.year' => 'nullable|integer|min:1950|max:2030',
            'languages' => 'nullable|array',
            'languages.*.language' => 'required_with:languages|string|max:100',
            'languages.*.proficiency' => 'nullable|string|in:basic,intermediate,fluent,native',
        ]);

        // Check if CV is complete
        $validated['cv_completed'] = !empty($validated['full_name']) 
            && !empty($validated['phone']) 
            && !empty($validated['summary']);

        /** @var User $user */
        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'CV profile updated successfully',
            'user' => $user->fresh(),
        ]);
    }

    /**
     * Upload profile photo.
     */
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $user = Auth::user();

        // Delete old photo if exists
        /** @var User $user */
        if ($user->profile_photo_path) {
            Storage::disk('public')->delete($user->profile_photo_path);
        }

        // Store new photo
        $path = $request->file('photo')->store('profile-photos', 'public');

        $user->update(['profile_photo_path' => $path]);

        return response()->json([
            'success' => true,
            'path' => Storage::url($path),
        ]);
    }

    /**
     * Download CV as PDF.
     */
    public function downloadPdf()
    {
        $user = Auth::user();

        $pdf = Pdf::loadView('cv.pdf', [
            'user' => $user,
        ]);

        $pdf->setPaper('a4', 'portrait');

        $filename = 'cv_' . ($user->username ?? $user->id) . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * View public CV profile.
     */
    public function publicView(string $username)
    {
        $user = User::where('username', $username)
            ->where('cv_completed', true)
            ->firstOrFail();

        // Check if user's CV visibility has expired
        if (!$user->isCvVisible()) {
            abort(404, 'This CV is no longer publicly available.');
        }

        return Inertia::render('Profile/CvPublic', [
            'user' => $user->only([
                'id', 'username', 'full_name', 'job_title', 'summary', 
                'phone', 'email', 'address', 'city', 'country',
                'profile_photo_path', 'avatar_url', 'skills', 
                'education', 'work_experience', 'certifications', 'languages',
                'social_links', 'date_of_birth',
            ]),
            'cvOwner' => [
                'subscription_tier' => $user->subscription_tier,
                'show_ads' => $user->show_ads,
            ],
        ]);
    }
}
