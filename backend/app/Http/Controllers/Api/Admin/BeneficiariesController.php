<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Beneficiary;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Beneficiaries — SENSITIVE data. Branch-scoped, minimal exposure.
 */
class BeneficiariesController extends BaseCrudController
{
    protected string $model = Beneficiary::class;
    protected string $module = 'beneficiaries';
    protected string $nameField = 'name';
    protected array $with = ['branch:id,name,code', 'assignee:id,name'];
    protected array $searchable = ['name', 'program', 'city', 'phone'];
    protected array $sortable = ['id', 'name', 'created_at'];

    protected function query(Request $request): Builder
    {
        $q = parent::query($request)
            ->when($request->filled('program'), fn (Builder $w) => $w->where('program', $request->input('program')));

        $user = $request->user();
        if (! $user->isSuperAdmin() && $user->data_scope === User::SCOPE_OWN_BRANCH) {
            $q->where('branch_id', $user->branch_id);
        }

        return $q;
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'type' => ['nullable', 'string', 'max:50'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'dob' => ['nullable', 'date'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'program' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['active', 'inactive', 'graduated'])],
            'notes' => ['nullable', 'string'],
            'branch_id' => ['nullable', Rule::exists('branches', 'id')],
            'assigned_to' => ['nullable', Rule::exists('users', 'id')],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';

        return $data;
    }
}
