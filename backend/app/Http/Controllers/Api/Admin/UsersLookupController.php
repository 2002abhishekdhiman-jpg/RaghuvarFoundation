<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Users list for assignment dropdowns (any authenticated admin with
 * support_requests.view or contact_messages.view access).
 */
class UsersLookupController extends BaseCrudController
{
    protected string $model = User::class;
    protected string $module = 'users';
    protected string $nameField = 'name';

    public function index(Request $request): JsonResponse
    {
        $rows = User::query()
            ->where('status', User::STATUS_ACTIVE)
            ->when($request->filled('search'), fn (Builder $q) => $q->where('name', 'like', '%'.$request->string('search').'%'))
            ->orderBy('name')
            ->limit(50)
            ->get(['id', 'name', 'email', 'branch_id']);

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $rows]);
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        $this->fail(['id' => ['Read-only lookup.']]);

        return [];
    }
}
