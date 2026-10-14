<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Event card ka chhota label (Education, Water, Care, ...)
        Schema::table('events', function (Blueprint $table) {
            $table->string('badge', 50)->nullable()->after('image');
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn('badge');
        });
    }
};
