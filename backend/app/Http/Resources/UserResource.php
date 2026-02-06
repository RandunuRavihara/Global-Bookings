<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->when($request->user()?->id === $this->id, $this->email),
            'bio' => $this->bio,
            'headline' => $this->headline,
            'subheadline' => $this->subheadline,
            'avatar_url' => $this->avatar_url,
            'cover_image_url' => $this->cover_image_url,
            'skills' => $this->skills,
            'theme_color' => $this->theme_color,
            'social_links' => $this->social_links,
            'timezone' => $this->timezone,
            'is_active' => $this->is_active,
            'services' => ServiceResource::collection($this->whenLoaded('services')),
            'services_count' => $this->whenCounted('services'),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
