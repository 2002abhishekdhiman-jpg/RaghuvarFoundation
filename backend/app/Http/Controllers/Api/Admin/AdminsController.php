<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Admin management — Super Admin territory.
 * Route-level permission middleware already enforced admins.* permissions;
 * this controller additionally guards against destructive self-actions.
 */
class AdminsController extends Controller
{
    public function __construct(private readonly ActivityLogger $logger)
    {
    }

    /** GET /api/v1/admin/admins */
    public function index(Request $request): JsonResponse
    {
        $q = User::with(['role:id,name,slug', 'branch:id,name,code'])
            ->whereIn('role_id', function ($query) {
                $query->select('id')->from('roles')->whereIn('slug', ['super-admin', 'admin', 'staff']);
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $s = $request->string('search');
                $query->where(fn ($w) => $w->where('name', 'like', "%{$s}%")
                    ->orWhere('email', 'like', "%{$s}%"));
            })
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->input('status')))
            ->orderBy('name')
            ->paginate((int) $request->input('per_page', 15));

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $q->items(), 'meta' => [
            'current_page' => $q->currentPage(),
            'last_page' => $q->lastPage(),
            'per_page' => $q->perPage(),
            'total' => $q->total(),
        ]]);
    }

    /** POST /api/v1/admin/admins */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:10'],
            'role_slug' => ['required', Rule::exists('roles', 'slug')->whereIn('slug', ['admin', 'staff', 'member'])],
            'branch_id' => ['nullable', Rule::exists('branches', 'id')],
            'status' => ['nullable', Rule::in(['active', 'disabled'])],
            'data_scope' => ['nullable', Rule::in(['GLOBAL', 'OWN_BRANCH', 'ASSIGNED_RECORDS', 'OWN_RECORDS'])],
            // Per-admin permission set chosen by Super Admin (enable checkboxes).
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'max:100', Rule::in(\Database\Seeders\DatabaseSeeder::PERMISSIONS)],
        ]);

        $this->guardPrivilegeEscalation($request, $validated['permissions'] ?? null);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => $validated['password'], // hashed cast
            'role_id' => \App\Models\Role::where('slug', $validated['role_slug'])->value('id'),
            'branch_id' => $validated['branch_id'] ?? null,
            'data_scope' => $validated['data_scope'] ?? 'OWN_BRANCH',
            'status' => $validated['status'] ?? 'active',
            'permissions_override' => $validated['permissions'] ?? null,
        ]);

        $this->logger->log($request->user()->id, 'created', 'admins', User::class, $user->id, "Created admin {$user->email}");

        return response()->json([
            'success' => true,
            'message' => 'Admin created successfully',
            'data' => ['id' => $user->id],
        ], 201);
    }

    /** GET /api/v1/admin/admins/{admin} */
    public function show(User $admin): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Success',
            'data' => $admin->load(['role:id,name,slug', 'branch:id,name,code'])
                ->only(['id', 'name', 'email', 'phone', 'status', 'data_scope', 'permissions_override', 'last_login_at', 'created_at']),
        ]);
    }

    /** PUT/PATCH /api/v1/admin/admins/{admin} */
    public function update(Request $request, User $admin): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'role_slug' => ['sometimes', Rule::exists('roles', 'slug')->whereIn('slug', ['admin', 'staff', 'member'])],
            'branch_id' => ['sometimes', 'nullable', Rule::exists('branches', 'id')],
            'status' => ['sometimes', Rule::in(['active', 'disabled'])],
            'data_scope' => ['sometimes', Rule::in(['GLOBAL', 'OWN_BRANCH', 'ASSIGNED_RECORDS', 'OWN_RECORDS'])],
            // null = inherit role permissions; [] = none; [...] = custom set.
            'permissions' => ['sometimes', 'nullable', 'array'],
            'permissions.*' => ['string', 'max:100', Rule::in(\Database\Seeders\DatabaseSeeder::PERMISSIONS)],
        ]);

        $this->guardPrivilegeEscalation($request, $validated['permissions'] ?? null);

        if (array_key_exists('permissions', $validated)) {
            $validated['permissions_override'] = $validated['permissions'];
            unset($validated['permissions']);
        }

        if (isset($validated['role_slug'])) {
            $validated['role_id'] = \App\Models\Role::where('slug', $validated['role_slug'])->value('id');
            unset($validated['role_slug']);
        }

        // Super Admin cannot disable/demote themselves accidentally.
        if ($admin->id === $request->user()->id && (isset($validated['status']) && $validated['status'] === 'disabled')) {
            throw ValidationException::withMessages(['status' => ['You cannot disable your own account.']]);
        }

        $admin->update($validated);

        $this->logger->log($request->user()->id, 'updated', 'admins', User::class, $admin->id, "Updated admin {$admin->email}");

        return response()->json(['success' => true, 'message' => 'Admin updated successfully']);
    }

    /**
     * Only Super Admin may grant permissions — and never more than the
     * actor themselves holds (prevents privilege escalation by a
     * delegated admins.create / admins.update holder).
     */
    private function guardPrivilegeEscalation(Request $request, ?array $permissions): void
    {
        if ($permissions === null) {
            return;
        }

        $actor = $request->user();

        if ($actor->isSuperAdmin()) {
            return;
        }

        $actorSlugs = $actor->permissionSlugs();

        if ($actorSlugs->contains('*')) {
            return;
        }

        foreach ($permissions as $slug) {
            $module = explode('.', $slug)[0];
            $granted = $actorSlugs->contains($slug) || $actorSlugs->contains($module.'.*');

            if (! $granted) {
                throw ValidationException::withMessages([
                    'permissions' => ["You cannot grant a permission you do not hold: {$slug}."],
                ]);
            }
        }
    }

    /** PATCH /api/v1/admin/admins/{admin}/disable */
    public function disable(Request $request, User $admin): JsonResponse
    {
        if ($admin->id === $request->user()->id) {
            throw ValidationException::withMessages(['status' => ['You cannot disable your own account.']]);
        }

        if ($admin->isSuperAdmin()) {
            throw ValidationException::withMessages(['status' => ['Super Admin accounts cannot be disabled.']]);
        }

        $admin->update(['status' => User::STATUS_DISABLED]);
        $admin->tokens()->delete(); // revoke active sessions

        $this->logger->log($request->user()->id, 'disabled', 'admins', User::class, $admin->id, "Disabled admin {$admin->email}");

        return response()->json(['success' => true, 'message' => 'Admin disabled']);
    }

    /** PATCH /api/v1/admin/admins/{admin}/enable */
    public function enable(Request $request, User $admin): JsonResponse
    {
        if ($admin->isSuperAdmin()) {
            throw ValidationException::withMessages(['status' => ['Super Admin accounts are always enabled.']]);
        }

        $admin->update(['status' => User::STATUS_ACTIVE]);

        $this->logger->log($request->user()->id, 'enabled', 'admins', User::class, $admin->id, "Enabled admin {$admin->email}");

        return response()->json(['success' => true, 'message' => 'Admin enabled']);
    }

    /** POST /api/v1/admin/admins/{admin}/reset-password */
    public function resetPassword(Request $request, User $admin): JsonResponse
    {
        $validated = $request->validate(['password' => ['required', 'string', 'min:10']]);

        $admin->forceFill(['password' => $validated['password']])->save();
        $admin->tokens()->delete(); // force re-login everywhere

        $this->logger->log($request->user()->id, 'password_reset', 'admins', User::class, $admin->id, "Reset password for {$admin->email}");

        return response()->json(['success' => true, 'message' => 'Password reset. The admin must log in again.']);
    }

    /** DELETE /api/v1/admin/admins/{admin} */
    public function destroy(Request $request, User $admin): JsonResponse
    {
        if ($admin->id === $request->user()->id) {
            throw ValidationException::withMessages(['id' => ['You cannot delete your own account.']]);
        }

        if ($admin->isSuperAdmin()) {
            throw ValidationException::withMessages(['id' => ['Super Admin cannot be deleted.']]);
        }

        if ($admin->donations()->exists()) {
            throw ValidationException::withMessages(['id' => ['This admin has donation records. Disable instead of deleting.']]);
        }

        $email = $admin->email;
        $admin->delete(); // soft delete

        $this->logger->log($request->user()->id, 'deleted', 'admins', User::class, $admin->id, "Deleted admin {$email}");

        return response()->json(['success' => true, 'message' => 'Admin deleted']);
    }
}
