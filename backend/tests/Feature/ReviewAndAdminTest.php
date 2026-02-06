<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Review;
use App\Models\Service;
use App\Models\User;
use App\Models\Availability;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Tests for the Review system and Admin dashboard features.
 */
class ReviewAndAdminTest extends TestCase
{
    use RefreshDatabase;

    protected User $provider;
    protected User $admin;
    protected Service $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->provider = User::factory()->create([
            'username' => 'review-provider',
            'timezone' => 'UTC',
        ]);

        $this->admin = User::factory()->create([
            'username' => 'admin-user',
            'is_admin' => true,
        ]);

        $this->service = Service::create([
            'user_id' => $this->provider->id,
            'name' => 'Review Test Service',
            'description' => 'For review testing',
            'duration' => 60,
            'price' => 5000,
            'category' => 'coaching',
            'is_active' => true,
        ]);

        Availability::create([
            'user_id' => $this->provider->id,
            'day_of_week' => 1,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
            'is_enabled' => true,
        ]);
    }

    // ─── Reviews ──────────────────────────────────────────────

    public function test_can_submit_review_for_completed_booking(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Reviewer',
            'client_email' => 'reviewer@example.com',
            'booking_date' => now()->subDay(),
            'status' => 'completed',
            'amount' => 5000,
        ]);

        $response = $this->postJson('/api/reviews', [
            'booking_id' => $booking->id,
            'rating' => 5,
            'comment' => 'Excellent service!',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('reviews', [
            'booking_id' => $booking->id,
            'rating' => 5,
        ]);
    }

    public function test_cannot_review_non_completed_booking(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Reviewer',
            'client_email' => 'reviewer@example.com',
            'booking_date' => now()->addDay(),
            'status' => 'pending',
            'amount' => 5000,
        ]);

        $response = $this->postJson('/api/reviews', [
            'booking_id' => $booking->id,
            'rating' => 5,
            'comment' => 'Too early!',
        ]);

        $response->assertStatus(422);
    }

    public function test_cannot_double_review(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Reviewer',
            'client_email' => 'reviewer@example.com',
            'booking_date' => now()->subDay(),
            'status' => 'completed',
            'amount' => 5000,
        ]);

        // First review
        $this->postJson('/api/reviews', [
            'booking_id' => $booking->id,
            'rating' => 5,
            'comment' => 'First',
        ])->assertStatus(201);

        // Second review - should fail
        $this->postJson('/api/reviews', [
            'booking_id' => $booking->id,
            'rating' => 4,
            'comment' => 'Second',
        ])->assertStatus(422);
    }

    public function test_can_fetch_provider_reviews(): void
    {
        $response = $this->getJson("/api/reviews/provider/{$this->provider->id}");

        $response->assertStatus(200);
        $response->assertJsonStructure(['reviews', 'stats']);
    }

    public function test_can_fetch_service_reviews(): void
    {
        $response = $this->getJson("/api/reviews/service/{$this->service->id}");

        $response->assertStatus(200);
        $response->assertJsonStructure(['reviews', 'stats']);
    }

    // ─── Admin Dashboard ──────────────────────────────────────

    public function test_admin_can_access_dashboard(): void
    {
        $response = $this->actingAs($this->admin)->get('/admin');

        $response->assertStatus(200);
    }

    public function test_non_admin_cannot_access_dashboard(): void
    {
        $response = $this->actingAs($this->provider)->get('/admin');

        $response->assertStatus(403);
    }

    public function test_unauthenticated_cannot_access_admin(): void
    {
        $response = $this->get('/admin');

        $response->assertRedirect('/login');
    }

    public function test_admin_can_list_users(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/admin/api/users');

        $response->assertStatus(200);
        $response->assertJsonStructure(['data']);
    }

    public function test_admin_can_toggle_user_admin_status(): void
    {
        $response = $this->actingAs($this->admin)
            ->postJson("/admin/api/users/{$this->provider->id}/toggle-admin");

        $response->assertStatus(200);

        $this->provider->refresh();
        $this->assertTrue($this->provider->is_admin);

        // Toggle back
        $this->actingAs($this->admin)
            ->postJson("/admin/api/users/{$this->provider->id}/toggle-admin");

        $this->provider->refresh();
        $this->assertFalse($this->provider->is_admin);
    }

    public function test_admin_can_list_all_bookings(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/admin/api/bookings');

        $response->assertStatus(200);
    }

    // ─── Security ─────────────────────────────────────────────

    public function test_security_headers_present(): void
    {
        $response = $this->get('/');

        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $response->assertHeader('X-XSS-Protection', '1; mode=block');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    // ─── User Model Analytics ─────────────────────────────────

    public function test_user_average_rating(): void
    {
        $booking = Booking::create([
            'service_id' => $this->service->id,
            'user_id' => $this->provider->id,
            'client_name' => 'Rater',
            'client_email' => 'rater@example.com',
            'booking_date' => now()->subDay(),
            'status' => 'completed',
            'amount' => 5000,
        ]);

        Review::create([
            'booking_id' => $booking->id,
            'service_id' => $this->service->id,
            'provider_id' => $this->provider->id,
            'client_name' => 'Rater',
            'client_email' => 'rater@example.com',
            'rating' => 4,
            'comment' => 'Good!',
        ]);

        $this->assertEquals(4.0, $this->provider->average_rating);
        $this->assertEquals(1, $this->provider->review_count);
    }
}
