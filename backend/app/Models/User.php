<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    public const STATUS_ACTIVE = 'active';
    public const STATUS_DISABLED = 'disabled';

    public const SCOPE_GLOBAL = 'GLOBAL';
    public const SCOPE_OWN_BRANCH = 'OWN_BRANCH';
    public const SCOPE_ASSIGNED_RECORDS = 'ASSIGNED_RECORDS';
    public const SCOPE_OWN_RECORDS = 'OWN_RECORDS';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'password',
        'status',
        'email_verified_at',
        'last_login_at',
        'branch_id',
        'role_id',
        'data_scope',
        'permissions_override',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'permissions_override' => 'array',
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class);
    }

    public function volunteers(): HasMany
    {
        return $this->hasMany(Volunteer::class);
    }

    public function fundraisers(): HasMany
    {
        return $this->hasMany(Fundraiser::class);
    }

    /*
    |--------------------------------------------------------------------------
    | RBAC
    |--------------------------------------------------------------------------
    */

    public function isSuperAdmin(): bool
    {
        return $this->role?->slug === 'super-admin';
    }

    /**
     * Effective permission slugs for this user.
     *  - Super Admin -> always ["*"]
     *  - permissions_override === null -> inherit role permissions
     *  - permissions_override = [] -> explicitly no permissions
     *  - permissions_override = [...] -> exact custom set chosen by Super Admin
     */
    public function permissionSlugs(): Collection
    {
        if ($this->isSuperAdmin()) {
            return collect(['*']);
        }

        if ($this->permissions_override !== null) {
            return collect($this->permissions_override);
        }

        return collect($this->role?->permission_slugs ?? []);
    }

    public function hasPermission(string $permission): bool
    {
        if ($this->status !== self::STATUS_ACTIVE) {
            return false;
        }

        $slugs = $this->permissionSlugs();

        if ($slugs->contains('*')) {
            return true;
        }

        if ($slugs->contains($permission)) {
            return true;
        }

        // Module wildcard: "donations.*" grants donations.view, donations.export, ...
        $module = explode('.', $permission)[0];

        return $slugs->contains($module.'.*');
    }

    /*
    |--------------------------------------------------------------------------
    | Data scope
    |--------------------------------------------------------------------------
    */

    public function canAccessBranch(?int $branchId): bool
    {
        if ($this->isSuperAdmin() || $this->data_scope === self::SCOPE_GLOBAL) {
            return true;
        }

        if ($this->data_scope === self::SCOPE_OWN_BRANCH) {
            return $branchId !== null && $branchId === $this->branch_id;
        }

        return true; // ASSIGNED_RECORDS / OWN_RECORDS are enforced per resource.
    }

    /**
     * Apply branch scope to a query that has a branch_id column.
     */
    public function applyBranchScope(Builder $query, string $column = 'branch_id'): Builder
    {
        if ($this->isSuperAdmin() || $this->data_scope === self::SCOPE_GLOBAL) {
            return $query;
        }

        if ($this->data_scope === self::SCOPE_OWN_BRANCH) {
            return $query->where($column, $this->branch_id);
        }

        return $query;
    }
}
