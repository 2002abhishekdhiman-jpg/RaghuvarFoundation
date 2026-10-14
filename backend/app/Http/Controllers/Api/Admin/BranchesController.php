<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Branch;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Branches — full CRUD; protected while users/campaigns reference them.
 */
class BranchesController extends BaseCrudController
{
    protected string $model = Branch::class;
    protected string $module = 'branches';
    protected string $nameField = 'name';
    protected array $withCount = ['users'];
    protected array $searchable = ['name', 'code', 'city', 'state'];
    protected array $sortable = ['id', 'name', 'city', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'code' => ['required', 'string', 'max:20', $this->unique('branches', 'code', $model)],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';

        return $data;
    }

    protected function assertDeletable(Request $request, Model $model): void
    {
        if ($model->users()->exists()) {
            $this->fail(['id' => ['This branch has users. Move them to another branch first.']]);
        }
        if ($model->campaigns()->exists()) {
            $this->fail(['id' => ['This branch has campaigns attached.']]);
        }
    }
}
