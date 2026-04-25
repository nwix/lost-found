<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\User;
use App\Models\PersonalAccessToken;
use Illuminate\Support\Facades\DB;
use App\Enums\Role;

class EventsZonesTest extends TestCase
{
    use RefreshDatabase;

    private function issueToken(User $user, string $name = 'test'): string
    {
        $token = bin2hex(random_bytes(20));
        $hash = hash('sha256', $token);
        PersonalAccessToken::create([
            'user_id' => $user->id,
            'name' => $name,
            'token_hash' => $hash,
            'abilities' => ['*'],
            'expires_at' => now()->addDay(),
        ]);
        return $token;
    }

    public function test_seeded_events_and_zones_are_listed_and_filterable()
    {
        $this->seed();

        $events = $this->getJson('/api/events')
            ->assertStatus(200)
            ->json();

        $this->assertNotEmpty($events);
        $event = collect($events)->firstWhere('name', 'Match Maroc vs Espagne');
        $this->assertNotNull($event, 'Seeded event not found');

        $zones = $this->getJson('/api/zones?event_id='.$event['id'])
            ->assertStatus(200)
            ->json();

        $this->assertNotEmpty($zones);
        $this->assertTrue(collect($zones)->contains(fn($z) => $z['code'] === 'BLOC_B'));
    }

    public function test_admin_can_create_event_and_zone_and_public_can_read()
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        $adminToken = $this->issueToken($admin);

        $eventId = $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->postJson('/api/events', [
                'name' => 'Conférence Tech Casablanca',
                'venue' => 'Palais des Congrès',
                'starts_at' => now()->addWeek()->toISOString(),
                'ends_at' => now()->addWeek()->addDay()->toISOString(),
                'active' => true,
            ])
            ->assertStatus(200)
            ->json('id');

        $zoneId = $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->postJson('/api/zones', [
                'name' => 'Hall Principal',
                'code' => 'HALL_PRINCIPAL',
                'event_id' => $eventId,
                'description' => 'Accueil et badge',
            ])
            ->assertStatus(200)
            ->json('id');

        $zones = $this->getJson('/api/zones?event_id='.$eventId)
            ->assertStatus(200)
            ->json();
        $this->assertTrue(collect($zones)->contains(fn($z) => $z['id'] === $zoneId));
    }

    public function test_reports_accept_event_and_zone()
    {
        $this->seed();

        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $viewerToken = $this->issueToken($viewer);

        $event = DB::table('events')->where('name', 'Match Maroc vs Espagne')->first();
        $zone = DB::table('zones')->where('code', 'BLOC_B')->first();
        $this->assertNotNull($event);
        $this->assertNotNull($zone);

        $resp = $this->withHeader('Authorization', 'Bearer '.$viewerToken)
            ->postJson('/api/lost-objects', [
                'category' => 'Portefeuille',
                'description' => 'Cuir marron, logo doré',
                'event_id' => $event->id,
                'zone_id' => $zone->id,
                'occurred_at' => now()->toISOString(),
                'language' => 'fr',
            ])
            ->assertStatus(200)
            ->json();

        $reportId = $resp['id'] ?? null;
        $this->assertNotNull($reportId);

        $report = DB::table('reports')->where('id', $reportId)->first();
        $this->assertEquals($event->id, $report->event_id);
        $this->assertEquals($zone->id, $report->zone_id);

        $lostMeta = DB::table('lost_objects')->where('report_id', $reportId)->first();
        $this->assertNotNull($lostMeta);
        $meta = json_decode($lostMeta->metadata ?? '{}', true);
        $this->assertEquals($event->id, $meta['event_id']);
        $this->assertEquals($zone->id, $meta['zone_id']);
    }
}
