<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\TeamMember;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Team members (team.*).
 */
class TeamMembersController extends BaseCrudController
{
    protected string $model = TeamMember::class;
    protected string $module = 'team';
    protected string $nameField = 'name';
    protected array $searchable = ['name', 'designation', 'email'];
    protected array $sortable = ['id', 'name', 'sort_order', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'designation' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'social_links' => ['nullable', 'array'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';
        $data['sort_order'] = $data['sort_order'] ?? 0;

        return $data;
    }
}
