<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Homepage counters ka prefix (₹25L jaisa)
        Schema::table('impact_statistics', function (Blueprint $table) {
            $table->string('prefix', 10)->nullable()->after('value');
        });
    }

    public function down(): void
    {
        Schema::table('impact_statistics', function (Blueprint $table) {
            $table->dropColumn('prefix');
        });
    }
};
