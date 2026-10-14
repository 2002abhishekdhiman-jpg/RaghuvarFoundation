<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Per-admin permission assignment:
 *  - Super Admin chooses exact permissions (enable checkboxes) on create
 *  - Permissions are editable later (update)
 *  - null = inherit role, [] = none, [...] = custom set
 *  - permission middleware enforces the chosen set
 */
class AdminPermissionsAssignmentTest extends TestCase
{
    use RefreshDatabase;

    private function superAdminToken(): string
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::whereHas('role', fn ($q) => $q->where('slug', 'super-admin'))->firstOrFail();

        return $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'SuperAdmin@123',
        ])->json('data.token');
    }

    public function test_super_admin_can_create_admin_with_custom_permissions(): void
    {
        $token = $this->superAdminToken();

        $response = $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/admin/admins', [
            'name' => 'Custom Perm Admin',
            'email' => 'customperm@raghuvar.test',
            'password' => 'CustomPerm@123',
            'role_slug' => 'staff', // role default = few permissions
            'permissions' => ['dashboard.view', 'causes.view', 'causes.update'],
        ]);

        $response->assertStatus(201);

        $user = User::where('email', 'customperm@raghuvar.test')->firstOrFail();

        $this->assertSame(['dashboard.view', 'causes.view', 'causes.update'], $user->permissions_override);
        $this->assertTrue($user->hasPermission('causes.update'));
        $this->assertFalse($user->hasPermission('causes.delete'));
        $this->assertFalse($user->hasPermission('donations.view')); // not in override
    }

    public function test_custom_permissions_are_enforced_by_middleware(): void
    {
        $this->seed(DatabaseSeeder::class);

        // Seed ke baad ek hi login is test me — session guard Sanctum se
        // pehle resolve hota hai, isliye do login mix karna avoid karte hain.
        $role = Role::where('slug', 'admin')->firstOrFail();
        $user = User::create([
            'name' => 'Enforced Admin',
            'email' => 'enforced@raghuvar.test',
            'password' => 'Enforced@123',
            'role_id' => $role->id, // role would grant much more
            'status' => 'active',
            'permissions_override' => ['dashboard.view', 'causes.view'],
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'enforced@raghuvar.test',
            'password' => 'Enforced@123',
        ])->assertStatus(200);

        $bearer = $login->json('data.token');
        $this->assertSame(['dashboard.view', 'causes.view'], $login->json('data.user.permissions'));

        // Granted -> 200
        $this->withHeader('Authorization', "Bearer {$bearer}")
            ->getJson('/api/v1/admin/causes')
            ->assertStatus(200);

        // Not granted (despite admin role holding it) -> 403
        $this->withHeader('Authorization', "Bearer {$bearer}")
            ->getJson('/api/v1/admin/volunteers')
            ->assertStatus(403);

        // Editing the set later flips enforcement immediately.
        $this->flushSession();
        $user->update(['permissions_override' => ['dashboard.view', 'volunteers.view']]);
        $user->refresh()->fresh('role');
        $this->assertTrue($user->hasPermission('volunteers.view'));
        $this->assertFalse($user->hasPermission('causes.view'));
    }

    public function test_permissions_can_be_edited_later(): void
    {
        $token = $this->superAdminToken();

        $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/admin/admins', [
            'name' => 'Editable Admin',
            'email' => 'editable@raghuvar.test',
            'password' => 'Editable@123',
            'role_slug' => 'staff',
            'permissions' => ['dashboard.view'],
        ])->assertStatus(201);

        $target = User::where('email', 'editable@raghuvar.test')->firstOrFail();

        // Add one, remove one
        $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/v1/admin/admins/{$target->id}", [
                'permissions' => ['dashboard.view', 'causes.view'],
            ])
            ->assertStatus(200);

        $target->refresh();
        $this->assertSame(['dashboard.view', 'causes.view'], $target->permissions_override);

        // Explicit empty set = no permissions at all
        $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/v1/admin/admins/{$target->id}", ['permissions' => []])
            ->assertStatus(200);

        $target->refresh();
        $this->assertSame([], $target->permissions_override);
        $this->assertFalse($target->hasPermission('dashboard.view'));

        // null = back to inheriting the role's permission set
        $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/v1/admin/admins/{$target->id}", ['permissions' => null])
            ->assertStatus(200);

        $target->refresh();
        $this->assertNull($target->permissions_override);
        $this->assertTrue($target->hasPermission('dashboard.view')); // staff role has it
    }

    public function test_invalid_permission_slug_is_rejected(): void
    {
        $token = $this->superAdminToken();

        $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/admin/admins', [
            'name' => 'Bad Slug Admin',
            'email' => 'badslug@raghuvar.test',
            'password' => 'BadSlug@123',
            'role_slug' => 'staff',
            'permissions' => ['not.a.real.permission'],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['permissions.0']);
    }

    public function test_list_returns_permissions_override_for_edit_form(): void
    {
        $token = $this->superAdminToken();

        $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/admin/admins', [
            'name' => 'Listed Admin',
            'email' => 'listed@raghuvar.test',
            'password' => 'Listed@123',
            'role_slug' => 'staff',
            'permissions' => ['dashboard.view'],
        ])->assertStatus(201);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/admins?search=listed@raghuvar.test')
            ->assertStatus(200);

        $this->assertSame(['dashboard.view'], $response->json('data.0.permissions_override'));
    }
}
