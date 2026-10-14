<?php

namespace App\Models\Concerns;

use App\Support\PublicCache;

/**
 * Content save/delete par public caches (home/causes/events/blog) flush karo —
 * admin edit ke baad site par stale data na dikhe.
 */
trait FlushesPublicCache
{
    protected static function bootFlushesPublicCache(): void
    {
        static::saved(fn () => PublicCache::bump());
        static::deleted(fn () => PublicCache::bump());
    }
}
