<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use FlushesPublicCache, HasFactory;

    public $timestamps = false;

    protected $fillable = ['key', 'value', 'type', 'group'];
}
