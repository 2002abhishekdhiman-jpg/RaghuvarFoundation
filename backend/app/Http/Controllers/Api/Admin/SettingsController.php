<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Setting;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Settings — key-value store (settings.view / settings.update).
 */
class SettingsController extends BaseCrudController
{
    protected string $model = Setting::class;
    protected string $module = 'settings';
    protected string $nameField = 'key';
    protected array $searchable = ['key', 'value'];
    protected array $sortable = ['id', 'key', 'group'];
    protected string $defaultSort = 'key';
    protected string $defaultDir = 'asc';

    /** All rows (small table), grouped ordering. */
    public function index(Request $request): JsonResponse
    {
        $rows = Setting::query()
            ->when($request->filled('group'), fn (Builder $q) => $q->where('group', $request->input('group')))
            ->orderBy('group')->orderBy('key')->get();

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $rows]);
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'key' => ['required', 'string', 'max:100', $this->unique('settings', 'key', $model)],
            'value' => ['nullable', 'string'],
            'type' => ['nullable', Rule::in(['text', 'number', 'boolean', 'json'])],
            'group' => ['nullable', 'string', 'max:50'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['type'] = $data['type'] ?? 'text';
        $data['group'] = $data['group'] ?? 'general';

        return $data;
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $setting = Setting::findOrFail($id);
        $data = $this->validatePayload($request, $setting);
        $data = $this->beforeSave($request, $data, $setting);

        // Key is immutable — only value/type/group change.
        unset($data['key']);
        $setting->update($data + ['updated_at' => now()]);

        $this->logger->log($request->user()->id, 'updated', 'settings', Setting::class, $setting->id, "Updated setting {$setting->key}");

        return response()->json(['success' => true, 'message' => 'Setting updated', 'data' => $setting]);
    }
}
