<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Cause extends Model
{
    use FlushesPublicCache, HasFactory, SoftDeletes;

    protected $fillable = [
        'title', 'slug', 'short_description', 'description', 'image', 'icon',
        'nav_label', 'eyebrow', 'accent', 'points', 'stats',
        'status', 'sort_order', 'meta_title', 'meta_description',
        'created_by', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'points' => 'array', // program page ke cards: [{title, text}]
            'stats' => 'array',  // program page ke counters: [{label, value}]
        ];
    }

    public function campaigns(): HasMany
    {
        return $this->hasMany(Campaign::class);
    }

    public function stories(): HasMany
    {
        return $this->hasMany(Story::class);
    }
}
