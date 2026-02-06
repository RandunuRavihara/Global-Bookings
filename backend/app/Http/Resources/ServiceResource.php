<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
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
            'user_id' => $this->user_id,
            'name' => $this->name,
            'description' => $this->description,
            'duration' => $this->duration,
            'buffer_minutes' => $this->buffer_minutes ?? 0,
            'price' => $this->price,
            'formatted_price' => $this->formattedPrice(),
            'is_active' => $this->is_active,
            'user' => new UserResource($this->whenLoaded('user')),
            'bookings_count' => $this->whenCounted('bookings'),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }

    /**
     * Get formatted price for display.
     */
    private function formattedPrice(): string
    {
        return '$' . number_format($this->price / 100, 2);
    }
}
