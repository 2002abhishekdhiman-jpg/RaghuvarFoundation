<?php

namespace Database\Seeders;

use App\Models\ImpactStatistic;
use Illuminate\Database\Seeder;

/**
 * Homepage counters (impact statistics) — demo values, NOT real NGO data.
 * Idempotent (updateOrCreate). Alag se: php artisan db:seed --class=ImpactStatsSeeder
 */
class ImpactStatsSeeder extends Seeder
{
    public function run(): void
    {
        // [title, value, suffix, prefix]
        $stats = [
            ['Total Campaigns', 120, '', ''],
            ['Total Fund Raised', 25, 'L', '₹'],
            ['Happy Volunteers', 850, '+', ''],
            ['Years of Fund Raising', 12, '', ''],
        ];

        foreach ($stats as $i => [$title, $value, $suffix, $prefix]) {
            ImpactStatistic::updateOrCreate(['title' => $title], [
                'value' => $value,
                'prefix' => $prefix,
                'suffix' => $suffix,
                'description' => 'Demo value — replace with real data',
                'sort_order' => $i,
                'status' => 'active',
            ]);
        }
    }
}
