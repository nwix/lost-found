<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    public function test_lost_object_creation()
    {
        $res = $this->postJson('/api/lost-objects', [
            'category' => 'sac',
            'description' => 'sac noir',
            'language' => 'fr',
        ]);
        $res->assertStatus(200);
        $this->assertDatabaseHas('reports', ['type' => 'object', 'category' => 'sac']);
    }

    public function test_found_object_creation()
    {
        $viewer = \App\Models\User::factory()->create();
        $raw = bin2hex(random_bytes(20));
        $hash = hash('sha256', $raw);
        \App\Models\PersonalAccessToken::create([
            'user_id' => $viewer->id,
            'name' => 'test',
            'token_hash' => $hash,
            'abilities' => ['*'],
            'expires_at' => now()->addDay(),
        ]);
        $res = $this->withHeader('Authorization', 'Bearer '.$raw)->postJson('/api/found-objects', [
            'category' => 'sac',
            'description' => 'trouvé près de l’entrée',
        ]);
        $res->assertStatus(200);
        $this->assertDatabaseHas('reports', ['type' => 'object', 'description' => 'trouvé près de l’entrée']);
    }

    public function test_lost_person_creation()
    {
        $viewer = \App\Models\User::factory()->create();
        $token = bin2hex(random_bytes(20));
        \App\Models\PersonalAccessToken::create([
            'user_id' => $viewer->id,
            'name' => 'test',
            'token_hash' => hash('sha256', $token),
            'abilities' => ['*'],
            'expires_at' => now()->addDay(),
        ]);
        $res = $this->withHeader('Authorization', 'Bearer '.$token)->postJson('/api/lost-persons', [
            'person_type' => 'enfant',
            'age_estimate' => 8,
            'clothing' => 't-shirt rouge',
        ]);
        $res->assertStatus(200);
        $this->assertDatabaseHas('reports', ['type' => 'person', 'priority' => 1]);
        $this->assertDatabaseHas('report_person_details', ['person_type' => 'enfant']);
    }
}
