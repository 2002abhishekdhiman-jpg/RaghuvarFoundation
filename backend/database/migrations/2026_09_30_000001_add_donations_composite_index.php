<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Donation graph + dashboard aggregates ke liye composite index:
 * (payment_status, created_at, cause_id)
 * WHERE payment_status = 'success' AND created_at BETWEEN ... AND cause_id = ?
 * par ab index range scan use hoga.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->index(['payment_status', 'created_at', 'cause_id'], 'donations_status_created_cause_idx');
        });
    }

    public function down(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->dropIndex('donations_status_created_cause_idx');
        });
    }
};
