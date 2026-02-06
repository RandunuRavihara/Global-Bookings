<?php

namespace Database\Seeders;

use App\Models\{User, Service, Availability, Booking};
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create([
            'id' => Str::uuid(),
            'name' => 'Demo User',
            'username' => 'demo-user',
            'email' => 'demo@example.com',
        ]);

        $service = Service::create([
            'id' => Str::uuid(),
            'user_id' => $user->id,
            'name' => 'Consultation',
            'description' => '30-minute call',
            'duration' => 30,
            'price' => 5000,
            'is_active' => true,
        ]);

        Availability::create([
            'id' => Str::uuid(),
            'user_id' => $user->id,
            'day_of_week' => 1,
            'start_time' => '09:00',
            'end_time' => '17:00',
            'is_enabled' => true,
        ]);

        Booking::create([
            'id' => Str::uuid(),
            'service_id' => $service->id,
            'user_id' => $user->id,
            'client_name' => 'Test Client',
            'client_email' => 'client@example.com',
            'booking_date' => date('Y-m-d H:i:s', strtotime('+1 day')),
            'status' => 'pending',
            'amount' => 5000,
        ]);
    }
}
