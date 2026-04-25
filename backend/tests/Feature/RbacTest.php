<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\User;
use App\Models\PersonalAccessToken;
use App\Enums\Role;

class RbacTest extends TestCase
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

    public function test_admin_dashboard_access_control()
    {
        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $staff = User::factory()->create(['role' => Role::Staff]);
        $admin = User::factory()->create(['role' => Role::Admin]);

        $viewerToken = $this->issueToken($viewer);
        $staffToken = $this->issueToken($staff);
        $adminToken = $this->issueToken($admin);

        $this->withHeader('Authorization', 'Bearer '.$viewerToken)
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403);

        $this->withHeader('Authorization', 'Bearer '.$staffToken)
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403);

        $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->getJson('/api/admin/dashboard')
            ->assertStatus(200);
    }

    public function test_staff_dashboard_access_control()
    {
        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $staff = User::factory()->create(['role' => Role::Staff]);
        $admin = User::factory()->create(['role' => Role::Admin]);

        $viewerToken = $this->issueToken($viewer);
        $staffToken = $this->issueToken($staff);
        $adminToken = $this->issueToken($admin);

        $this->withHeader('Authorization', 'Bearer '.$viewerToken)
            ->getJson('/api/staff/dashboard')
            ->assertStatus(403);

        $this->withHeader('Authorization', 'Bearer '.$staffToken)
            ->getJson('/api/staff/dashboard')
            ->assertStatus(200);

        $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->getJson('/api/staff/dashboard')
            ->assertStatus(403);
    }

    public function test_user_dashboard_access_control()
    {
        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $staff = User::factory()->create(['role' => Role::Staff]);
        $admin = User::factory()->create(['role' => Role::Admin]);

        $viewerToken = $this->issueToken($viewer);
        $staffToken = $this->issueToken($staff);
        $adminToken = $this->issueToken($admin);

        $this->withHeader('Authorization', 'Bearer '.$viewerToken)
            ->getJson('/api/user/dashboard')
            ->assertStatus(200);

        $this->withHeader('Authorization', 'Bearer '.$staffToken)
            ->getJson('/api/user/dashboard')
            ->assertStatus(403);

        $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->getJson('/api/user/dashboard')
            ->assertStatus(403);
    }

    public function test_menu_items_by_role()
    {
        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $staff = User::factory()->create(['role' => Role::Staff]);
        $admin = User::factory()->create(['role' => Role::Admin]);

        $viewerToken = $this->issueToken($viewer);
        $staffToken = $this->issueToken($staff);
        $adminToken = $this->issueToken($admin);

        $vr = $this->withHeader('Authorization', 'Bearer '.$viewerToken)
            ->getJson('/api/menu')
            ->assertStatus(200)
            ->json();
        $sr = $this->withHeader('Authorization', 'Bearer '.$staffToken)
            ->getJson('/api/menu')
            ->assertStatus(200)
            ->json();
        $ar = $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->getJson('/api/menu')
            ->assertStatus(200)
            ->json();

        $this->assertEquals('viewer', $vr['role']);
        $this->assertEquals('staff', $sr['role']);
        $this->assertEquals('admin', $ar['role']);

        $this->assertTrue(collect($vr['items'])->contains(fn($i) => $i['path'] === '/user'));
        $this->assertTrue(collect($sr['items'])->contains(fn($i) => $i['path'] === '/staff'));
        $this->assertTrue(collect($ar['items'])->contains(fn($i) => $i['path'] === '/admin'));
        $this->assertTrue(collect($ar['items'])->contains(fn($i) => ($i['action'] ?? null) === 'logout'));
    }

    public function test_logout_endpoint_clears_token()
    {
        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $token = $this->issueToken($viewer);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/logout')
            ->assertStatus(200);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user/dashboard')
            ->assertStatus(401);
    }

    public function test_zones_store_requires_admin()
    {
        $staff = User::factory()->create(['role' => Role::Staff]);
        $admin = User::factory()->create(['role' => Role::Admin]);

        $staffToken = $this->issueToken($staff);
        $adminToken = $this->issueToken($admin);

        $this->withHeader('Authorization', 'Bearer '.$staffToken)
            ->postJson('/api/zones', [
                'name' => 'Zone A',
                'code' => 'ZA',
            ])->assertStatus(403);

        $this->withHeader('Authorization', 'Bearer '.$adminToken)
            ->postJson('/api/zones', [
                'name' => 'Zone B',
                'code' => 'ZB',
            ])->assertStatus(200);
    }

    public function test_my_declarations_requires_auth()
    {
        $viewer = User::factory()->create(['role' => Role::Viewer]);
        $token = $this->issueToken($viewer);

        $this->getJson('/api/my-declarations')->assertStatus(401);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/my-declarations')
            ->assertStatus(200);
    }
}
