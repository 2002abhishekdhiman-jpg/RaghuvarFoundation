<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Per-admin permission override.
     *  null  -> inherit role permissions (previous behaviour)
     *  []    -> explicitly no permissions
     *  [...] -> exact custom permission set (module.action slugs)
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->json('permissions_override')->nullable()->after('data_scope');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('permissions_override');
        });
    }
};
