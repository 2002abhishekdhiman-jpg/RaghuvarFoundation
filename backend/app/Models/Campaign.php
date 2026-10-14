<?php

namespace App\Models;

use App\Models\Concerns\BumpsDashboardCache;
use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Campaign extends Model
{
    use BumpsDashboardCache, FlushesPublicCache, HasFactory, SoftDeletes;

    protected $fillable = [
        'cause_id', 'branch_id', 'title', 'slug', 'short_description', 'description',
        'cover_image', 'goal_amount', 'raised_amount', 'start_date', 'end_date',
        'status', 'is_featured', 'is_urgent', 'created_by', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'goal_amount' => 'decimal:2',
            'raised_amount' => 'decimal:2',
            'start_date' => 'date',
            'end_date' => 'date',
            'is_featured' => 'boolean',
            'is_urgent' => 'boolean',
        ];
    }

    public function cause(): BelongsTo
    {
        return $this->belongsTo(Cause::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class);
    }
}
