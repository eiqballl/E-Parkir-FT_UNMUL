<?php

namespace Tests\Feature;

use Database\Seeders\ParkingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParkingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_ais_login_and_logout(): void
    {
        $login = $this->postJson('/api/auth/login', [
            'nim' => '2509116041',
            'password' => 'secret123',
        ]);

        $login->assertOk()
            ->assertJsonPath('user.nim', '2509116041')
            ->assertJsonPath('user.name', 'Ahmad Fajar Novia')
            ->assertJsonPath('user.faculty', 'Sistem Informasi · Fakultas Teknik')
            ->assertJsonStructure(['token']);

        $this->postJson('/api/auth/logout')
            ->assertOk()
            ->assertJsonStructure(['message']);
    }

    public function test_parking_areas_list_detail_and_trends(): void
    {
        $this->seed(ParkingSeeder::class);

        $list = $this->getJson('/api/parking/areas');
        $list->assertOk()
            ->assertJsonPath('summary.active_areas', 6)
            ->assertJsonCount(6, 'data')
            ->assertJsonCount(24, 'data.0.slots');

        $filtered = $this->getJson('/api/parking/areas?vehicle=motor');
        $filtered->assertOk()->assertJsonCount(3, 'data');

        $detail = $this->getJson('/api/parking/areas/gedung-c-motor');
        $detail->assertOk()
            ->assertJsonPath('data.id', 'gedung-c-motor')
            ->assertJsonCount(24, 'data.slots');

        $trends = $this->getJson('/api/parking/areas/gedung-c-motor/trends');
        $trends->assertOk()
            ->assertJsonPath('area_id', 'gedung-c-motor')
            ->assertJsonCount(8, 'days.Sel');
    }

    public function test_support_report_can_be_submitted(): void
    {
        $response = $this->postJson('/api/support/reports', [
            'nim' => '2509116041',
            'topic' => 'Data slot tidak sesuai',
            'message' => 'Slot A01 di Gedung C tampak kosong.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.topic', 'Data slot tidak sesuai');

        $this->assertDatabaseHas('support_reports', [
            'nim' => '2509116041',
            'topic' => 'Data slot tidak sesuai',
        ]);
    }
}
