<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Document;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Documents (documents.view permission module).
 */
class DocumentsController extends BaseCrudController
{
    protected string $model = Document::class;
    protected string $module = 'documents';
    protected string $nameField = 'title';
    protected array $searchable = ['title', 'type', 'description'];
    protected array $sortable = ['id', 'title', 'year', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'type' => ['required', 'string', 'max:50'],
            'file_path' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'year' => ['nullable', 'integer', 'min:1990', 'max:2100'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['status'] = $data['status'] ?? 'active';
        $data['uploaded_by'] ??= $request->user()->id;

        return $data;
    }
}
