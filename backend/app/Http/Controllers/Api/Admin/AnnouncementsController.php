<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Announcement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Homepage announcements.
 */
class AnnouncementsController extends BaseCrudController
{
    protected string $model = Announcement::class;
    protected string $module = 'announcements';
    protected string $nameField = 'title';
    protected array $searchable = ['title', 'description'];
    protected array $sortable = ['id', 'start_at', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'link' => ['nullable', 'string', 'max:300'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'start_at' => ['nullable', 'date'],
            'end_at' => ['nullable', 'date', 'after_or_equal:start_at'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';
        $data['created_by'] ??= $request->user()->id;

        return $data;
    }
}
