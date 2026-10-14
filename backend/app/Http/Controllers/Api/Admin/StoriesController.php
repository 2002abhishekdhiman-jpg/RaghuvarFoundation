<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Story;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Success stories (stories.*).
 */
class StoriesController extends BaseCrudController
{
    protected string $model = Story::class;
    protected string $module = 'stories';
    protected array $with = ['cause:id,title,slug'];
    protected array $searchable = ['title', 'slug', 'excerpt'];
    protected array $sortable = ['id', 'title', 'published_at', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'content' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'cause_id' => ['nullable', Rule::exists('causes', 'id')],
            'status' => ['nullable', Rule::in(['draft', 'published', 'archived'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['slug'] = $this->slugFor('stories', $data['slug'] ?? $data['title'], $model);
        $data['status'] = $data['status'] ?? 'draft';
        if (($data['status'] ?? '') === 'published' && empty($data['published_at']) && ($model === null || $model->published_at === null)) {
            $data['published_at'] = now();
        }
        $data['created_by'] ??= $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        return $data;
    }
}
