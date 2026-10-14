<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Volunteer;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Volunteer applications — read + approve/reject workflow.
 */
class VolunteersController extends BaseCrudController
{
    protected string $model = Volunteer::class;
    protected string $module = 'volunteers';
    protected string $nameField = 'name';
    protected array $searchable = ['name', 'email', 'phone', 'city'];
    protected array $sortable = ['id', 'name', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when(in_array($request->input('status'), ['pending', 'approved', 'rejected', 'inactive'], true),
                fn (Builder $q) => $q->where('status', $request->input('status')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'phone' => ['sometimes', 'string', 'max:20'],
            'city' => ['sometimes', 'nullable', 'string', 'max:100'],
            'occupation' => ['sometimes', 'nullable', 'string', 'max:150'],
            'availability' => ['sometimes', 'nullable', 'string', 'max:100'],
            'message' => ['sometimes', 'nullable', 'string'],
            'status' => ['sometimes', Rule::in(['pending', 'approved', 'rejected', 'inactive'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        // Approve/reject through the dedicated endpoints keeps audit fields correct.
        unset($data['status'], $data['approved_by'], $data['approved_at']);

        return $data;
    }

    /** PATCH /volunteers/{id}/approve */
    public function approve(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        return $this->decide($request, $id, Volunteer::STATUS_APPROVED);
    }

    /** PATCH /volunteers/{id}/reject */
    public function reject(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        return $this->decide($request, $id, Volunteer::STATUS_REJECTED);
    }

    private function decide(Request $request, int $id, string $status): \Illuminate\Http\JsonResponse
    {
        $volunteer = Volunteer::findOrFail($id);
        $volunteer->update([
            'status' => $status,
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        $this->logger->log($request->user()->id, $status, 'volunteers', Volunteer::class, $id, "Volunteer {$volunteer->email} {$status}");

        return response()->json(['success' => true, 'message' => "Volunteer {$status}", 'data' => $volunteer]);
    }
}
