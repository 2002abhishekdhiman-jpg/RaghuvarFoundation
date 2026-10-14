<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\ActivityLogger;
use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;
use Illuminate\Validation\ValidationException;

/**
 * Generic permission-aware CRUD for admin modules.
 *
 * Subclasses configure via $model, $module, $with, $searchable, $sortable,
 * $defaultSort and override hook methods for custom behaviour
 * (slugs, numbers, protected rows, approval workflows, etc.).
 */
abstract class BaseCrudController extends Controller
{
    protected string $model;
    protected string $module;            // permission module slug, e.g. "causes"
    protected string $nameField = 'title';
    protected array $with = [];
    protected array $withCount = [];
    protected array $searchable = ['title'];
    protected array $sortable = ['id', 'created_at'];
    protected string $defaultSort = 'id';
    protected string $defaultDir = 'desc';

    public function __construct(protected readonly ActivityLogger $logger)
    {
    }

    // ------------------------------------------------------------------
    // GET index — filters, search, sort, pagination
    // ------------------------------------------------------------------
    public function index(Request $request): JsonResponse
    {
        $q = $this->query($request);

        if ($request->filled('search')) {
            $s = $request->string('search');
            $q->where(function (Builder $w) use ($s) {
                foreach ($this->searchable as $i => $col) {
                    $w->{$i === 0 ? 'where' : 'orWhere'}($col, 'like', "%{$s}%");
                }
            });
        }

        if ($request->filled('status')) {
            $q->where('status', $request->input('status'));
        }

        $sort = in_array($request->input('sort', 'id'), $this->sortable, true) ? $request->input('sort', 'id') : 'id';
        $dir = strtolower($request->input('dir', $this->defaultDir)) === 'asc' ? 'asc' : 'desc';
        $q->orderBy($sort, $dir)->orderBy('id', $dir);

        $p = $q->paginate(max(1, min(100, (int) $request->input('per_page', 15))));

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $p->items(), 'meta' => [
            'current_page' => $p->currentPage(),
            'last_page' => $p->lastPage(),
            'per_page' => $p->perPage(),
            'total' => $p->total(),
        ]]);
    }

    // ------------------------------------------------------------------
    // POST store
    // ------------------------------------------------------------------
    public function store(Request $request): JsonResponse
    {
        $data = $this->validatePayload($request);
        $data = $this->beforeSave($request, $data, null);

        $model = $this->newModel();
        $model->fill($data)->save();

        $this->logger->log($request->user()->id, 'created', $this->module, $this->model, $model->id, "Created {$this->module}: {$this->label($model)}");

        return response()->json([
            'success' => true,
            'message' => ucfirst($this->module).' created successfully',
            'data' => $this->serialize($model->refresh()),
        ], 201);
    }

    // ------------------------------------------------------------------
    // GET show
    // ------------------------------------------------------------------
    public function show(Request $request, int $id): JsonResponse
    {
        $model = $this->query($request)->findOrFail($id);

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $this->serialize($model)]);
    }

    // ------------------------------------------------------------------
    // PUT/PATCH update
    // ------------------------------------------------------------------
    public function update(Request $request, int $id): JsonResponse
    {
        $model = $this->query($request)->findOrFail($id);

        $data = $this->validatePayload($request, $model);
        $data = $this->beforeSave($request, $data, $model);

        $model->fill($data)->save();

        $this->logger->log($request->user()->id, 'updated', $this->module, $this->model, $model->id, "Updated {$this->module}: {$this->label($model)}");

        return response()->json(['success' => true, 'message' => ucfirst($this->module).' updated successfully', 'data' => $this->serialize($model->refresh())]);
    }

    // ------------------------------------------------------------------
    // DELETE destroy
    // ------------------------------------------------------------------
    public function destroy(Request $request, int $id): JsonResponse
    {
        $model = $this->query($request)->findOrFail($id);

        $this->assertDeletable($request, $model);

        $label = $this->label($model);
        $model->delete();

        $this->logger->log($request->user()->id, 'deleted', $this->module, $this->model, $id, "Deleted {$this->module}: {$label}");

        return response()->json(['success' => true, 'message' => ucfirst($this->module).' deleted successfully']);
    }

    // ------------------------------------------------------------------
    // Shared query builder (index/show) — override to add scopes
    // ------------------------------------------------------------------
    protected function query(Request $request): Builder
    {
        $q = $this->newModel()->query();
        if ($this->with !== []) {
            $q->with($this->with);
        }
        if ($this->withCount !== []) {
            $q->withCount($this->withCount);
        }

        return $q;
    }

    protected function newModel(): Model
    {
        $class = $this->model;
        if (! class_exists($class)) {
            $class = '\\App\\Models\\'.ltrim($this->model, '\\');
        }

        return new $class();
    }

    protected function label(Model $model): string
    {
        return (string) ($model->{$this->nameField} ?? $model->getKey());
    }

    protected function serialize(Model $model): Model
    {
        return $model;
    }

    // ------------------------------------------------------------------
    // Extension hooks
    // ------------------------------------------------------------------

    /** Validate the request and return the fillable data array. */
    abstract protected function validatePayload(Request $request, ?Model $model = null): array;

    /** Mutate data before save: slugs, numbers, created_by, published_at, ... */
    protected function beforeSave(Request $request, array $data, ?Model $model): array
    {
        return $data;
    }

    /** Guard against destructive actions. Throw ValidationException to block. */
    protected function assertDeletable(Request $request, Model $model): void
    {
    }

    // ------------------------------------------------------------------
    // Helpers for subclasses
    // ------------------------------------------------------------------

    /** Unique rule that ignores the current row on update. */
    protected function unique(string $table, string $column, ?Model $model = null): Unique
    {
        return $model === null
            ? Rule::unique($table, $column)
            : Rule::unique($table, $column)->ignore($model->getKey());
    }

    /** Auto-generate a unique slug from a title. */
    protected function slugFor(string $table, string $title, ?Model $model = null): string
    {
        $base = Str::slug($title) !== '' ? Str::slug($title) : Str::lower(Str::random(8));
        $slug = $base;
        $i = 1;
        while ($this->newModel()->newQuery()
            ->when($model !== null, fn (Builder $w) => $w->whereKeyNot($model->getKey()))
            ->where('slug', $slug)->exists()) {
            $slug = $base.'-'.++$i;
        }

        return $slug;
    }

    /** Throw a validation error collection. */
    protected function fail(array $messages): never
    {
        throw ValidationException::withMessages($messages);
    }
}
