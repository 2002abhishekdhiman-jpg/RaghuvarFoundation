<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Testimonials (testimonials.*).
 */
class TestimonialsController extends BaseCrudController
{
    protected string $model = Testimonial::class;
    protected string $module = 'testimonials';
    protected string $nameField = 'name';
    protected array $searchable = ['name', 'content'];
    protected array $sortable = ['id', 'name', 'sort_order', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'designation' => ['nullable', 'string', 'max:150'],
            'image' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'string', 'max:2000'],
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
