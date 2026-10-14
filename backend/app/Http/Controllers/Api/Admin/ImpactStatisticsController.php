<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\ImpactStatistic;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Impact statistics shown on the homepage.
 */
class ImpactStatisticsController extends BaseCrudController
{
    protected string $model = ImpactStatistic::class;
    protected string $module = 'impact_stats';
    protected string $nameField = 'title';
    protected array $searchable = ['title', 'description'];
    protected array $sortable = ['id', 'title', 'sort_order'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'value' => ['required', 'integer', 'min:0'],
            'prefix' => ['nullable', 'string', 'max:10'],
            'suffix' => ['nullable', 'string', 'max:10'],
            'description' => ['nullable', 'string', 'max:300'],
            'icon' => ['nullable', 'string', 'max:50'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'status' => ['nullable', \Illuminate\Validation\Rule::in(['active', 'inactive'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';
        $data['sort_order'] = $data['sort_order'] ?? 0;

        return $data;
    }
}
