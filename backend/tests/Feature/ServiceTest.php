<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    public function test_authenticated_user_can_create_service(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/services', [
                'name' => 'Consulting Session',
                'description' => '1-hour consulting session',
                'duration' => 60,
                'buffer_minutes' => 15,
                'price' => 10000,
                'is_active' => true,
            ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('services', [
            'user_id' => $this->user->id,
            'name' => 'Consulting Session',
            'buffer_minutes' => 15,
        ]);
    }

    public function test_authenticated_user_can_list_their_services(): void
    {
        Service::create([
            'user_id' => $this->user->id,
            'name' => 'Service 1',
            'duration' => 30,
            'price' => 5000,
            'is_active' => true,
        ]);

        Service::create([
            'user_id' => $this->user->id,
            'name' => 'Service 2',
            'duration' => 60,
            'price' => 10000,
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/services');

        $response->assertStatus(200);
        $response->assertJsonCount(2, 'data');
    }

    public function test_user_can_only_update_own_service(): void
    {
        $otherUser = User::factory()->create();
        $otherService = Service::create([
            'user_id' => $otherUser->id,
            'name' => 'Other Service',
            'duration' => 30,
            'price' => 5000,
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->user)
            ->patchJson("/api/services/{$otherService->id}", [
                'name' => 'Hacked Service',
                'duration' => 30,
                'price' => 5000,
            ]);

        $response->assertStatus(403);
    }

    public function test_user_can_update_own_service(): void
    {
        $service = Service::create([
            'user_id' => $this->user->id,
            'name' => 'My Service',
            'duration' => 30,
            'price' => 5000,
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->user)
            ->patchJson("/api/services/{$service->id}", [
                'name' => 'Updated Service',
                'duration' => 30,
                'price' => 7500,
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('services', [
            'id' => $service->id,
            'name' => 'Updated Service',
            'price' => 7500,
        ]);
    }

    public function test_user_can_delete_own_service(): void
    {
        $service = Service::create([
            'user_id' => $this->user->id,
            'name' => 'Service to Delete',
            'duration' => 30,
            'price' => 5000,
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->user)
            ->deleteJson("/api/services/{$service->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('services', ['id' => $service->id]);
    }

    public function test_unauthenticated_user_cannot_access_services_api(): void
    {
        $response = $this->getJson('/api/services');
        $response->assertStatus(401);
    }
}
