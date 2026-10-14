<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\BlogPost;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BlogController extends BaseCrudController
{
    protected string $model = BlogPost::class;
    protected string $module = 'blog';
    protected array $with = ['author:id,name', 'category:id,name,slug'];
    protected array $searchable = ['title', 'slug', 'excerpt'];
    protected array $sortable = ['id', 'title', 'published_at', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when($request->filled('category_id'), fn (Builder $q) => $q->where('category_id', (int) $request->input('category_id')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'content' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'category_id' => ['nullable', Rule::exists('blog_categories', 'id')],
            'status' => ['nullable', Rule::in(['draft', 'published', 'archived'])],
            'published_at' => ['nullable', 'date'],
            'meta_title' => ['nullable', 'string', 'max:200'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['slug'] = $this->slugFor('blog_posts', $data['slug'] ?? $data['title'], $model);
        $data['status'] = $data['status'] ?? 'draft';
        if (($data['status'] ?? '') === 'published' && empty($data['published_at']) && ($model === null || $model->published_at === null)) {
            $data['published_at'] = now();
        }
        $data['author_id'] ??= $request->user()->id;

        return $data;
    }
}
