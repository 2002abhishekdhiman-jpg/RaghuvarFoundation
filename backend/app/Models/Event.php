<?php

namespace App\Models;

use App\Models\Concerns\BumpsDashboardCache;
use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use BumpsDashboardCache, FlushesPublicCache, HasFactory;

    protected $fillable = [
        'title', 'slug', 'description', 'image', 'badge', 'venue', 'address',
        'start_at', 'end_at', 'registration_required', 'registration_limit',
        'status', 'created_by', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'registration_required' => 'boolean',
        ];
    }
}
