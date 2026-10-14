<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['name', 'designation', 'image', 'content', 'status', 'sort_order'];
}
