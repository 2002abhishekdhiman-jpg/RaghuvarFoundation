<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ImpactStatistic extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['title', 'value', 'prefix', 'suffix', 'description', 'icon', 'sort_order', 'status'];
}
