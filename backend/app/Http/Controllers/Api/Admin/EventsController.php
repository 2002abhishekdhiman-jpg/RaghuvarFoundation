<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Event;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EventsController extends BaseCrudController
{
    protected string $model = Event::class;
    protected string $module = 'events';
    protected array $searchable = ['title', 'slug', 'venue', 'description'];
    protected array $sortable = ['id', 'title', 'start_at', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when($request->input('upcoming') === 'true', fn (Builder $q) => $q->where('start_at', '>=', now()));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:255'],
            'badge' => ['nullable', 'string', 'max:50'],
            'venue' => ['nullable', 'string', 'max:200'],
            'address' => ['nullable', 'string', 'max:255'],
            'start_at' => ['required', 'date'],
            'end_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            'registration_required' => ['nullable', 'boolean'],
            'registration_limit' => ['nullable', 'integer', 'min:1'],
            'status' => ['nullable', Rule::in(['draft', 'published', 'cancelled', 'completed'])],
        ]);
    }

    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        $data['slug'] = $this->slugFor('events', $data['slug'] ?? $data['title'], $model);
        $data['status'] = $data['status'] ?? 'draft';
        $data['registration_required'] = (bool) ($data['registration_required'] ?? false);
        $data['created_by'] ??= $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        return $data;
    }
}
