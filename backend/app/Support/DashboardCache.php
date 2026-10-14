<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

/**
 * Dashboard ke liye versioned cache keys.
 * Database cache driver tags support nahi karta, isliye ek global
 * version counter rakha hai — badalne par purane keys expire ho jate hain
 * (TTL tak orphan reh sakte hain, jo harmless hai).
 */
class DashboardCache
{
    public const VERSION_KEY = 'dash:version';

    public static function version(): int
    {
        $v = Cache::get(self::VERSION_KEY);
        return $v === null ? 1 : (int) $v;
    }

    /** Data badalne par call karo (model saved/deleted hooks se). */
    public static function bump(): void
    {
        try {
            Cache::increment(self::VERSION_KEY);
        } catch (\Throwable) {
            // cache unavailable — koi baat nahi, request phir bhi chalegi
        }
    }

    public static function key(string $suffix, int $userId): string
    {
        return sprintf('dash:v%d:%s:u%d', self::version(), $suffix, $userId);
    }
}
