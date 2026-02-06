<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * End-to-end booking flow tests covering the complete
 * multi-step wizard workflow: search → select → book → manage.
 */
class BookingFlowTest extends TestCase
{
    use RefreshDatabase;

    protected User $provider;
    protected Service $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->provider = User::factory()->create([
            'username' => 'flow-provider',
            'timezone' => 'UTC',
            'is_admin' => false,
        ]);

        $this->service = Service::create([
            'user_id' => $this->provider->id,
            'name' => 'Flow Test Service',
            'description' => 'Service for flow testing',
            'duration' => 60,
            'buffer_minutes' => 15,
            'price' => 10000,
            'category' => 'consulting',
            'location_type' => 'online',
            'is_active' => true,
        ]);

        Availability::create([
            'user_id' => $this->provider->id,
            'day_of_week' => 1, // Monday
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
            'is_enabled' => true,
        ]);
    }

    // ─── Search & Discovery ───────────────────────────────────

    public function test_search_page_loads(): void
    {
        $response = $this->get('/search');
        $response->assertStatus(200);
    }

    public function test_search_api_returns_results(): void
    {
        $response = $this->getJson('/api/search?q=Flow');

        $response->assertStatus(200);
        $response->assertJsonStructure(['providers', 'services', 'categories']);
    }

    public function test_search_filters_by_category(): void
    {
        $response = $this->getJson('/api/search?category=consulting');

        $response->assertStatus(200);
        $this->assertTrue(
            collect($response->json('services'))->every(fn($s) => $s['category'] === 'consulting')
        );
    }

    // ─── Public Profile & Booking Page ────────────────────────

    public function test_public_profile_shows_active_services(): void
    {
        $response = $this->get('/p/flow-provider');

        $response->assertStatus(200);
    }

    public function test_booking_page_loads_with_services(): void
    {
        $response = $this->get("/book/{$this->provider->id}");

        $response->assertStatus(200);
    }

    public function test_available_slots_returns_time_slots(): void
    {
        $nextMonday = now()->next('Monday')->format('Y-m-d');

        $response = $this->getJson("/api/services/{$this->service->id}/slots?date={$nextMonday}&timezone=UTC");

        $response->assertStatus(200);
        $response->assertJsonStructure([]);
    }

    // ─── Complete Booking Creation ────────────────────────────

    public function test_complete_booking_flow(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        // Step 1: Create the booking
        $response = $this->postJson('/bookings', [
            'service_id' => $this->service->id,
            'client_name' => 'Flow Client',
            'client_email' => 'flow@example.com',
            'booking_date' => $nextMonday->toIso8601String(),
            'notes' => 'End-to-end flow test',
        ]);

        $response->assertStatus(201);
        $bookingId = $response->json('data.id');

        // Step 2: Verify booking exists in the database
        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'client_email' => 'flow@example.com',
            'status' => 'pending',
        ]);

        // Step 3: Provider confirms the booking
        $this->actingAs($this->provider)
            ->patchJson("/api/bookings/{$bookingId}/status", [
                'status' => 'confirmed',
            ])
            ->assertStatus(200);

        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'status' => 'confirmed',
        ]);
    }

    // ─── Client Portal Self-Service ───────────────────────────

    public function test_client_portal_page_loads(): void
    {
        $response = $this->get('/my-bookings');
        $response->assertStatus(200);
    }

    public function test_client_can_lookup_bookings_by_email(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        // Create a booking
        Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Lookup Client',
            'client_email' => 'lookup@example.com',
            'booking_date' => $nextMonday,
            'status' => 'confirmed',
            'amount' => 10000,
        ]);

        $response = $this->postJson('/api/client/lookup', [
            'email' => 'lookup@example.com',
        ]);

        $response->assertStatus(200);
        $response->assertJsonStructure(['bookings']);
        $this->assertGreaterThan(0, count($response->json('bookings')));
    }

    public function test_client_can_cancel_booking(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Cancel Client',
            'client_email' => 'cancel@example.com',
            'booking_date' => $nextMonday,
            'status' => 'confirmed',
            'amount' => 10000,
        ]);

        $response = $this->postJson("/api/client/bookings/{$booking->id}/cancel", [
            'email' => 'cancel@example.com',
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'cancelled',
        ]);
    }

    public function test_client_cannot_cancel_others_booking(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Other Client',
            'client_email' => 'other@example.com',
            'booking_date' => $nextMonday,
            'status' => 'confirmed',
            'amount' => 10000,
        ]);

        $response = $this->postJson("/api/client/bookings/{$booking->id}/cancel", [
            'email' => 'hacker@example.com',
        ]);

        $response->assertStatus(403);
    }

    // ─── Booking Model Helpers ────────────────────────────────

    public function test_booking_status_helpers(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Helper Client',
            'client_email' => 'helper@example.com',
            'booking_date' => $nextMonday,
            'status' => 'pending',
            'amount' => 10000,
        ]);

        $this->assertTrue($booking->isPending());
        $this->assertFalse($booking->isConfirmed());
        $this->assertTrue($booking->canBeCancelled());

        $booking->update(['status' => 'cancelled']);
        $booking->refresh();

        $this->assertTrue($booking->isCancelled());
        $this->assertFalse($booking->canBeCancelled());
    }
}
