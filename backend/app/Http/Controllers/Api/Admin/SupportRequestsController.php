<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\SupportRequest;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Support requests ("Need Help") — read, assign, status workflow.
 */
class SupportRequestsController extends BaseCrudController
{
    protected string $model = SupportRequest::class;
    protected string $module = 'support_requests';
    protected string $nameField = 'request_number';
    protected array $with = ['assignee:id,name,email'];
    protected array $searchable = ['request_number', 'name', 'phone', 'email', 'location'];
    protected array $sortable = ['id', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when(in_array($request->input('status'), ['pending', 'under_review', 'approved', 'rejected', 'in_progress', 'completed'], true),
                fn (Builder $q) => $q->where('status', $request->input('status')))
            ->when($request->filled('support_type'), fn (Builder $q) => $q->where('support_type', $request->input('support_type')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'status' => ['sometimes', Rule::in(['pending', 'under_review', 'approved', 'rejected', 'in_progress', 'completed'])],
            'assigned_to' => ['sometimes', 'nullable', Rule::exists('users', 'id')],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        if (($data['status'] ?? '') === 'completed') {
            $data['resolved_at'] = now();
        }

        return $data;
    }
}
