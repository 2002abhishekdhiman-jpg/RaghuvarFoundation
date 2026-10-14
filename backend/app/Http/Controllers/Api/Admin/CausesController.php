<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Cause;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CausesController extends BaseCrudController
{
    protected string $model = Cause::class;
    protected string $module = 'causes';
    protected array $searchable = ['title', 'slug', 'short_description'];
    protected array $sortable = ['id', 'title', 'sort_order', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:50'],
            'nav_label' => ['nullable', 'string', 'max:60'],
            'eyebrow' => ['nullable', 'string', 'max:100'],
            'accent' => ['nullable', Rule::in(['brand', 'teal', 'rose', 'forest'])],
            // Program page ke cards/counters — admin textarea (JSON string) ya array bhej sakta hai
            'points' => ['nullable'], // string|array dono chalte hain; beforeSave normalize karta hai
            'stats' => ['nullable'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'meta_title' => ['nullable', 'string', 'max:200'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['slug'] = isset($data['slug']) && $data['slug'] !== ''
            ? $this->slugFor('causes', $data['slug'], $model)
            : $this->slugFor('causes', $data['title'], $model);
        $data['status'] = $data['status'] ?? 'active';
        $data['sort_order'] = $data['sort_order'] ?? 0;
        $data['accent'] = $data['accent'] ?? 'brand';

        // Points/stats: JSON string (admin textarea) → clean array of rows
        $data['points'] = $this->normalizeRows($data['points'] ?? null, ['title', 'text']);
        $data['stats'] = $this->normalizeRows($data['stats'] ?? null, ['label', 'value', 'suffix']);

        $data['created_by'] ??= $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        return $data;
    }

    /**
     * Admin textarea (JSON) ya already-decoded array ko saaf rows me badlo.
     * Invalid JSON → null (page fallback content dikha dega).
     */
    private function normalizeRows(mixed $raw, array $keys): ?array
    {
        if ($raw === null || $raw === '') {
            return null;
        }
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            if (! is_array($decoded)) {
                return null;
            }
            $raw = $decoded;
        }
        if (! is_array($raw)) {
            return null;
        }

        $rows = [];
        foreach (array_slice($raw, 0, 12) as $row) {
            if (! is_array($row)) {
                continue;
            }
            $clean = [];
            foreach ($keys as $k) {
                $v = $row[$k] ?? null;
                $clean[$k] = $k === 'value'
                    ? (int) $v
                    : mb_substr(trim((string) $v), 0, 500);
            }
            // Pehla field khali ho to row bekaar hai
            if ($clean[$keys[0]] === '' || $clean[$keys[0]] === 0) {
                continue;
            }
            $rows[] = $clean;
        }

        return $rows === [] ? null : $rows;
    }

    protected function assertDeletable(Request $request, Model $model): void
    {
        if ($model->campaigns()->exists()) {
            $this->fail(['id' => ['This cause has campaigns. Delete or move its campaigns first.']]);
        }
    }
}
