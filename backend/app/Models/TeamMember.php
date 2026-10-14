<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = [
        'name', 'designation', 'bio', 'image', 'email', 'phone',
        'social_links', 'sort_order', 'status',
    ];

    protected function casts(): array
    {
        return [
            'social_links' => 'array',
        ];
    }
}
