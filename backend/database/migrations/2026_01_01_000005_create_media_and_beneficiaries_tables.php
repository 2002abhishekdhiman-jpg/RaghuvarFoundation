<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------------------
        // Gallery categories (must exist before media FK below)
        // --------------------------------------------------------------
        Schema::create('gallery_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 180)->unique();
            $table->string('description', 500)->nullable();
            $table->timestamps();
        });

        // --------------------------------------------------------------
        // Media (binary files live on storage, never in MySQL)
        // --------------------------------------------------------------
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained('gallery_categories')->nullOnDelete();
            $table->string('file_name');
            $table->string('file_path');
            $table->string('file_type', 20)->nullable(); // image | video | document
            $table->string('mime_type', 100)->nullable();
            $table->string('alt_text', 300)->nullable();
            $table->string('caption', 500)->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index('file_type');
        });

        // --------------------------------------------------------------
        // Beneficiaries (SENSITIVE - never exposed publicly)
        // --------------------------------------------------------------
        Schema::create('beneficiaries', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('type', 50)->nullable();
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->date('dob')->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 100)->nullable();
            $table->string('program', 100)->nullable();
            $table->string('status', 20)->default('active');
            $table->text('notes')->nullable();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['program', 'status']);
            $table->index('branch_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('beneficiaries');
        Schema::dropIfExists('media');
        Schema::dropIfExists('gallery_categories');
    }
};
