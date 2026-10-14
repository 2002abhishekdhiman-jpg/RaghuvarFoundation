<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Program pages (/causes/[slug]) + nav dropdown ka content — admin se editable
        Schema::table('causes', function (Blueprint $table) {
            $table->string('nav_label', 60)->nullable()->after('icon');   // dropdown label; null = dropdown me na dikhao
            $table->string('eyebrow', 100)->nullable()->after('nav_label');
            $table->string('accent', 10)->nullable()->default('brand')->after('eyebrow');
            $table->json('points')->nullable()->after('accent');          // [{title, text}] — program page ke 4 cards
            $table->json('stats')->nullable()->after('points');           // [{label, value}] — program page ke counters
        });
    }

    public function down(): void
    {
        Schema::table('causes', function (Blueprint $table) {
            $table->dropColumn(['nav_label', 'eyebrow', 'accent', 'points', 'stats']);
        });
    }
};
