<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Media library metadata. Files are stored on disk/S3; this tracks records.
 */
class MediaController extends BaseCrudController
{
    protected string $model = Media::class;
    protected string $module = 'media';
    protected string $nameField = 'file_name';
    protected array $with = ['category:id,name,slug'];
    protected array $searchable = ['file_name', 'alt_text', 'caption'];
    protected array $sortable = ['id', 'file_name', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when(in_array($request->input('file_type'), ['image', 'video', 'document'], true),
                fn (Builder $q) => $q->where('file_type', $request->input('file_type')))
            ->when($request->filled('category_id'), fn (Builder $q) => $q->where('category_id', (int) $request->input('category_id')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'category_id' => ['nullable', Rule::exists('gallery_categories', 'id')],
            'file_name' => ['required', 'string', 'max:255'],
            'file_path' => ['required', 'string', 'max:255'],
            'file_type' => ['nullable', Rule::in(['image', 'video', 'document'])],
            'mime_type' => ['nullable', 'string', 'max:100'],
            'alt_text' => ['nullable', 'string', 'max:300'],
            'caption' => ['nullable', 'string', 'max:500'],
        ]);
    }
}
