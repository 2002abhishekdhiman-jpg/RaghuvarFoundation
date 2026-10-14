<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndRbacTest extends TestCase
{
    use RefreshDatabase;

    private function seedAndLogin(string $roleSlug): array
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::whereHas('role', fn ($q) => $q->where('slug', $roleSlug))->firstOrFail();

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => match ($roleSlug) {
                'super-admin' => 'SuperAdmin@123',
                'admin' => 'Admin@12345',
                'staff' => 'Staff@12345',
                default => 'Staff@12345',
            },
        ]);

        $token = $response->json('data.token');

        return [$user, $token];
    }

    /** TEST 6: Disabled admin cannot login. */
    public function test_disabled_admin_cannot_login(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::whereHas('role', fn ($q) => $q->where('slug', 'admin'))->firstOrFail();
        $user->update(['status' => User::STATUS_DISABLED]);

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'Admin@12345',
        ])->assertStatus(403)
            ->assertJson(['success' => false, 'message' => 'Account disabled']);
    }

    /** TEST 3: Non-admin (member role) cannot access admin APIs. */
    public function test_non_admin_cannot_access_admin_apis(): void
    {
        $this->seed(DatabaseSeeder::class);

        $role = Role::where('slug', 'member')->firstOrFail();
        $member = User::create([
            'name' => 'Public Member',
            'email' => 'member@raghuvar.test',
            'password' => 'Member@12345',
            'role_id' => $role->id,
            'status' => 'active',
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'member@raghuvar.test',
            'password' => 'Member@12345',
        ])->assertStatus(403); // login endpoint itself rejects non-back-office roles

        $this->getJson('/api/v1/admin/dashboard')->assertStatus(401);
    }

    /** TEST 7: User without permission cannot access protected module. */
    public function test_user_without_permission_gets_403(): void
    {
        [, $token] = $this->seedAndLogin('staff');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/admins')
            ->assertStatus(403)
            ->assertJson(['success' => false, 'message' => 'Forbidden']);
    }

    /** TEST 1: Admin without admins.delete must receive 403 on delete. */
    public function test_admin_without_delete_permission_gets_403_on_delete(): void
    {
        [, $token] = $this->seedAndLogin('admin');

        $target = User::whereHas('role', fn ($q) => $q->where('slug', 'staff'))->firstOrFail();

        $this->withHeader('Authorization', "Bearer {$token}")
            ->deleteJson("/api/v1/admin/admins/{$target->id}")
            ->assertStatus(403);
    }

    /** Super Admin has full access to admin management. */
    public function test_super_admin_can_manage_admins(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/admins')
            ->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** Dashboard is permission-aware: staff without donations.view gets no donation stats. */
    public function test_dashboard_is_permission_aware(): void
    {
        [, $token] = $this->seedAndLogin('staff');

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard')
            ->assertStatus(200);

        $this->assertArrayNotHasKey('donations', $response->json('data'));
        $this->assertArrayHasKey('volunteers', $response->json('data'));
    }

    /** Unauthenticated admin API access returns 401. */
    public function test_unauthenticated_admin_access_returns_401(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertStatus(401);
    }

    /** Public endpoints stay open and healthy. */
    public function test_public_causes_endpoint_works(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/causes')
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(6, 'data');
    }
}
