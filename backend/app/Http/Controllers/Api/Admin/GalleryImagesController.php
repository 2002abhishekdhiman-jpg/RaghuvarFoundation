<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\GalleryImage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Gallery images (gallery.* permissions).
 * File upload lives with the media service; these accept a file path/URL.
 */
class GalleryImagesController extends BaseCrudController
{
    protected string $model = GalleryImage::class;
    protected string $module = 'gallery';
    protected string $nameField = 'title';
    protected array $with = ['category:id,name,slug'];
    protected array $searchable = ['title', 'caption', 'alt_text'];
    protected array $sortable = ['id', 'title', 'sort_order', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when($request->filled('category_id'), fn (Builder $q) => $q->where('category_id', (int) $request->input('category_id')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'category_id' => ['nullable', Rule::exists('gallery_categories', 'id')],
            'title' => ['nullable', 'string', 'max:200'],
            'caption' => ['nullable', 'string', 'max:500'],
            'alt_text' => ['nullable', 'string', 'max:300'],
            'file_path' => ['required', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';
        $data['sort_order'] = $data['sort_order'] ?? 0;

        return $data;
    }
}
