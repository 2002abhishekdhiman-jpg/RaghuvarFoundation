<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

/**
 * Public content caches (home, causes, events, blog) ke liye versioned keys.
 * Database driver tags support nahi karta — isliye ek global version counter
 * rakha hai: content save/delete par version badalta hai, purane keys TTL tak
 * orphan reh kar expire ho jate hain (harmless).
 */
class PublicCache
{
    public const VERSION_KEY = 'public:version';

    public static function version(): int
    {
        $v = Cache::get(self::VERSION_KEY);

        return $v === null ? 1 : (int) $v;
    }

    /** Content badalne par call karo (model saved/deleted hooks se). */
    public static function bump(): void
    {
        try {
            // add pehle — increment missing key par version "1" par reset na kare,
            // warna purane v1 cache dobara valid ho jate.
            Cache::add(self::VERSION_KEY, 1, null);
            Cache::increment(self::VERSION_KEY);
        } catch (\Throwable) {
            // cache unavailable — koi baat nahi, request phir bhi chalegi
        }
    }

    public static function key(string $suffix): string
    {
        return sprintf('public:v%d:%s', self::version(), $suffix);
    }
}
