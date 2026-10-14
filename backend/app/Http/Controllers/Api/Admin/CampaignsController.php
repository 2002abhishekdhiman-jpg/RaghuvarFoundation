<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Campaign;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CampaignsController extends BaseCrudController
{
    protected string $model = Campaign::class;
    protected string $module = 'campaigns';
    protected array $with = ['cause:id,title,slug', 'branch:id,name,code'];
    protected array $searchable = ['title', 'slug', 'short_description'];
    protected array $sortable = ['id', 'title', 'goal_amount', 'raised_amount', 'start_date', 'end_date', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when($request->filled('cause_id'), fn (Builder $q) => $q->where('cause_id', (int) $request->input('cause_id')))
            ->when($request->filled('branch_id'), fn (Builder $q) => $q->where('branch_id', (int) $request->input('branch_id')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'cause_id' => ['required', Rule::exists('causes', 'id')],
            'branch_id' => ['nullable', Rule::exists('branches', 'id')],
            'title' => ['required', 'string', 'max:200'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'goal_amount' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['nullable', Rule::in(['draft', 'published', 'closed'])],
            'is_featured' => ['nullable', 'boolean'],
            'is_urgent' => ['nullable', 'boolean'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['slug'] = $this->slugFor('campaigns', $data['slug'] ?? $data['title'], $model);
        $data['status'] = $data['status'] ?? 'draft';
        $data['is_featured'] = (bool) ($data['is_featured'] ?? false);
        $data['is_urgent'] = (bool) ($data['is_urgent'] ?? false);
        $data['created_by'] ??= $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        return $data;
    }

    protected function assertDeletable(Request $request, Model $model): void
    {
        if ($model->donations()->where('payment_status', 'success')->exists()) {
            $this->fail(['id' => ['This campaign has successful donations and cannot be deleted. Close it instead.']]);
        }
    }
}
