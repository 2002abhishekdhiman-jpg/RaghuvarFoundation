<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Role;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Roles — list with users count, create/update with permission slugs.
 * System roles cannot be deleted; their name/slug are protected.
 */
class RolesController extends BaseCrudController
{
    protected string $model = Role::class;
    protected string $module = 'roles';
    protected string $nameField = 'name';
    protected array $withCount = ['users'];
    protected array $searchable = ['name', 'slug', 'description'];
    protected array $sortable = ['id', 'name', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', $this->unique('roles', 'slug', $model)],
            'description' => ['nullable', 'string', 'max:500'],
            'permission_slugs' => ['nullable', 'array'],
            'permission_slugs.*' => ['string', 'max:100'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        if ($model?->is_system) {
            // System roles: name/slug fixed, only permissions/description editable.
            unset($data['name'], $data['slug']);
        }
        if (! isset($data['slug']) || $data['slug'] === '') {
            $data['slug'] = $this->slugFor('roles', $data['name'] ?? ($model?->name ?? ''), $model);
        }
        $data['permission_slugs'] = array_values($data['permission_slugs'] ?? []);

        return $data;
    }

    protected function assertDeletable(Request $request, Model $model): void
    {
        if ($model->is_system) {
            $this->fail(['id' => ['System roles cannot be deleted.']]);
        }
        if ($model->users()->exists()) {
            $this->fail(['id' => ['This role has users. Move them to another role first.']]);
        }
    }
}
