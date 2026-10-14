<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Activity logs — read-only audit trail (activity_logs.view).
 */
class ActivityLogsController extends BaseCrudController
{
    protected string $model = ActivityLog::class;
    protected string $module = 'activity_logs';
    protected string $nameField = 'description';
    protected array $with = ['user:id,name,email'];
    protected array $searchable = ['action', 'module', 'description', 'ip_address'];
    protected array $sortable = ['id', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when($request->filled('module'), fn (Builder $q) => $q->where('module', $request->input('module')))
            ->when($request->filled('action'), fn (Builder $q) => $q->where('action', $request->input('action')))
            ->when($request->filled('user_id'), fn (Builder $q) => $q->where('user_id', (int) $request->input('user_id')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        $this->fail(['id' => ['Activity logs are read-only.']]);

        return [];
    }
}
