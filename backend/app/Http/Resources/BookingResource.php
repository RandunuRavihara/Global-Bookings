<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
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
            'service_id' => $this->service_id,
            'user_id' => $this->user_id,
            'client_name' => $this->client_name,
            'client_email' => $this->client_email,
            'client_timezone' => $this->client_timezone,
            'notes' => $this->notes,
            'booking_date' => $this->booking_date?->toIso8601String(),
            'booking_end_date' => $this->when(
                $this->service,
                fn () => $this->booking_date?->copy()->addMinutes($this->service->duration)->toIso8601String()
            ),
            'status' => $this->status,
            'amount' => $this->amount,
            'currency' => $this->currency,
            'payment_status' => $this->payment_status,
            'cancellation_reason' => $this->cancellation_reason,
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'refund_amount' => $this->refund_amount,
            'refunded_at' => $this->refunded_at?->toIso8601String(),
            'service' => new ServiceResource($this->whenLoaded('service')),
            'user' => new UserResource($this->whenLoaded('user')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
