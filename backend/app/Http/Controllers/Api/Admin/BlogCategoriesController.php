<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\BlogCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class BlogCategoriesController extends BaseCrudController
{
    protected string $model = BlogCategory::class;
    protected string $module = 'blog';
    protected string $nameField = 'name';
    protected array $searchable = ['name', 'slug'];
    protected array $sortable = ['id', 'name', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['slug'] = $this->slugFor('blog_categories', $data['slug'] ?? $data['name'], $model);

        return $data;
    }
}
