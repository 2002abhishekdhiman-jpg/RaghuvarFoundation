<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Fundraiser;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Fundraiser applications — CRUD + approve/reject workflow.
 */
class FundraisersController extends BaseCrudController
{
    protected string $model = Fundraiser::class;
    protected string $module = 'fundraisers';
    protected string $nameField = 'title';
    protected array $with = ['user:id,name,email'];
    protected array $searchable = ['title', 'slug'];
    protected array $sortable = ['id', 'title', 'goal_amount', 'raised_amount', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when(in_array($request->input('approval'), ['pending', 'approved', 'rejected'], true),
                fn (Builder $q) => $q->where('approval_status', $request->input('approval')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'description' => ['sometimes', 'nullable', 'string'],
            'goal_amount' => ['sometimes', 'numeric', 'min:0', 'max:9999999999.99'],
            'start_date' => ['sometimes', 'nullable', 'date'],
            'end_date' => ['sometimes', 'nullable', 'date', 'after_or_equal:start_date'],
            'status' => ['sometimes', Rule::in(['draft', 'published', 'closed'])],
        ]);
    }

    /** PATCH /fundraisers/{id}/approve */
    public function approve(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        return $this->decide($request, $id, Fundraiser::APPROVAL_APPROVED);
    }

    /** PATCH /fundraisers/{id}/reject */
    public function reject(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        return $this->decide($request, $id, Fundraiser::APPROVAL_REJECTED);
    }

    private function decide(Request $request, int $id, string $approval): \Illuminate\Http\JsonResponse
    {
        $fundraiser = Fundraiser::findOrFail($id);
        $fundraiser->update([
            'approval_status' => $approval,
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
            'status' => $approval === Fundraiser::APPROVAL_APPROVED ? 'published' : $fundraiser->status,
        ]);

        $this->logger->log($request->user()->id, $approval, 'fundraisers', Fundraiser::class, $id, "Fundraiser {$fundraiser->title} {$approval}");

        return response()->json(['success' => true, 'message' => "Fundraiser {$approval}", 'data' => $fundraiser]);
    }
}
