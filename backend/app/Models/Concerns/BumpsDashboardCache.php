<?php

namespace App\Models\Concerns;

use App\Support\DashboardCache;

/**
 * Dashboard cache ko har relevant model ke save/delete par invalidate karo.
 * Database driver ke liye version-counter approach — key me version aata hai.
 */
trait BumpsDashboardCache
{
    protected static function bootBumpsDashboardCache(): void
    {
        static::saved(fn () => DashboardCache::bump());
        static::deleted(fn () => DashboardCache::bump());
    }
}
