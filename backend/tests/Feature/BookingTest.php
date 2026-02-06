<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    protected User $provider;
    protected Service $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->provider = User::factory()->create([
            'username' => 'test-provider',
            'timezone' => 'UTC',
        ]);

        $this->service = Service::create([
            'user_id' => $this->provider->id,
            'name' => 'Test Service',
            'description' => 'A test service',
            'duration' => 60,
            'buffer_minutes' => 15,
            'price' => 5000,
            'is_active' => true,
        ]);

        // Create availability for Monday (day 1)
        Availability::create([
            'user_id' => $this->provider->id,
            'day_of_week' => 1, // Monday
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
            'is_enabled' => true,
        ]);
    }

    public function test_can_create_booking(): void
    {
        // Find next Monday
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        $response = $this->postJson('/bookings', [
            'service_id' => $this->service->id,
            'client_name' => 'John Doe',
            'client_email' => 'john@example.com',
            'booking_date' => $nextMonday->toIso8601String(),
            'notes' => 'Looking forward to it!',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'data' => [
                'id',
                'service_id',
                'client_name',
                'client_email',
                'booking_date',
                'status',
            ],
        ]);

        $this->assertDatabaseHas('bookings', [
            'client_email' => 'john@example.com',
            'status' => 'pending',
        ]);
    }

    public function test_cannot_create_booking_outside_availability(): void
    {
        // Try to book on Sunday when provider is not available
        $nextSunday = now()->next('Sunday')->setTime(10, 0);

        $response = $this->postJson('/bookings', [
            'service_id' => $this->service->id,
            'client_name' => 'John Doe',
            'client_email' => 'john@example.com',
            'booking_date' => $nextSunday->toIso8601String(),
        ]);

        $response->assertStatus(400);
        $response->assertJson([
            'error' => 'Selected time is outside provider availability',
        ]);
    }

    public function test_cannot_double_book_same_slot(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        // Create first booking
        Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'First Client',
            'client_email' => 'first@example.com',
            'booking_date' => $nextMonday,
            'status' => 'confirmed',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'paid',
        ]);

        // Try to book same time
        $response = $this->postJson('/bookings', [
            'service_id' => $this->service->id,
            'client_name' => 'Second Client',
            'client_email' => 'second@example.com',
            'booking_date' => $nextMonday->toIso8601String(),
        ]);

        $response->assertStatus(400);
        $response->assertJson([
            'error' => 'This time slot is already booked',
        ]);
    }

    public function test_cannot_book_in_the_past(): void
    {
        $pastDate = now()->subDays(1)->setTime(10, 0);

        $response = $this->postJson('/bookings', [
            'service_id' => $this->service->id,
            'client_name' => 'John Doe',
            'client_email' => 'john@example.com',
            'booking_date' => $pastDate->toIso8601String(),
        ]);

        // FormRequest validation returns 422 with validation errors
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['booking_date']);
    }

    public function test_cannot_book_inactive_service(): void
    {
        $this->service->update(['is_active' => false]);

        $nextMonday = now()->next('Monday')->setTime(10, 0);

        $response = $this->postJson('/bookings', [
            'service_id' => $this->service->id,
            'client_name' => 'John Doe',
            'client_email' => 'john@example.com',
            'booking_date' => $nextMonday->toIso8601String(),
        ]);

        $response->assertStatus(400);
        $response->assertJson([
            'error' => 'Service is inactive',
        ]);
    }

    public function test_authenticated_user_can_list_their_bookings(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Test Client',
            'client_email' => 'client@example.com',
            'booking_date' => now()->addDay(),
            'status' => 'pending',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'pending',
        ]);

        $response = $this->actingAs($this->provider)
            ->getJson('/api/bookings');

        $response->assertStatus(200);
        $response->assertJsonCount(1, 'data');
    }

    public function test_can_filter_bookings_by_status(): void
    {
        Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Client 1',
            'client_email' => 'client1@example.com',
            'booking_date' => now()->addDay(),
            'status' => 'pending',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'pending',
        ]);

        Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Client 2',
            'client_email' => 'client2@example.com',
            'booking_date' => now()->addDays(2),
            'status' => 'confirmed',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'paid',
        ]);

        $response = $this->actingAs($this->provider)
            ->getJson('/api/bookings?status=confirmed');

        $response->assertStatus(200);
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.status', 'confirmed');
    }

    public function test_provider_can_cancel_booking(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Test Client',
            'client_email' => 'client@example.com',
            'booking_date' => now()->addDay(),
            'status' => 'confirmed',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'paid',
        ]);

        $response = $this->actingAs($this->provider)
            ->postJson("/api/bookings/{$booking->id}/cancel", [
                'reason' => 'Schedule conflict',
            ]);

        $response->assertStatus(200);
        $response->assertJsonPath('data.status', 'cancelled');

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'cancelled',
            'cancellation_reason' => 'Schedule conflict',
        ]);
    }

    public function test_cannot_cancel_already_cancelled_booking(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Test Client',
            'client_email' => 'client@example.com',
            'booking_date' => now()->addDay(),
            'status' => 'cancelled',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'pending',
        ]);

        $response = $this->actingAs($this->provider)
            ->postJson("/api/bookings/{$booking->id}/cancel");

        $response->assertStatus(400);
        $response->assertJson([
            'error' => 'Booking is already cancelled',
        ]);
    }

    public function test_can_get_available_slots(): void
    {
        $nextMonday = now()->next('Monday');

        $response = $this->getJson("/api/services/{$this->service->id}/slots?date={$nextMonday->format('Y-m-d')}");

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'slots' => [
                '*' => ['start', 'end', 'datetime'],
            ],
        ]);
    }

    public function test_available_slots_exclude_booked_times(): void
    {
        $nextMonday = now()->next('Monday')->setTime(10, 0);

        // Book 10:00 slot
        Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Existing Client',
            'client_email' => 'existing@example.com',
            'booking_date' => $nextMonday,
            'status' => 'confirmed',
            'amount' => 5000,
            'currency' => 'usd',
            'payment_status' => 'paid',
        ]);

        $response = $this->getJson("/api/services/{$this->service->id}/slots?date={$nextMonday->format('Y-m-d')}");

        $response->assertStatus(200);
        
        // 10:00 slot should not be in available slots
        $slots = $response->json('slots');
        $slotStarts = array_column($slots, 'start');
        $this->assertNotContains('10:00', $slotStarts);
    }
}
