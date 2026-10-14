<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------------------
        // Donations
        // --------------------------------------------------------------
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->string('donation_number', 30)->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('donor_name', 150);
            $table->string('donor_email');
            $table->string('donor_phone', 20)->nullable();
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('INR');
            $table->enum('donation_type', ['one_time', 'monthly'])->default('one_time');
            $table->foreignId('cause_id')->nullable()->constrained('causes')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('campaigns')->nullOnDelete();
            $table->enum('payment_status', ['pending', 'success', 'failed', 'refunded'])->default('pending');
            $table->boolean('anonymous')->default(false);
            $table->string('receipt_number', 40)->nullable();
            $table->timestamp('receipt_generated_at')->nullable();
            $table->timestamps();
            $table->index(['payment_status', 'created_at']);
            $table->index(['cause_id', 'campaign_id']);
            $table->index('donor_email');
        });

        // --------------------------------------------------------------
        // Payment transactions (gateway-side truth)
        // --------------------------------------------------------------
        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_id')->constrained('donations')->cascadeOnDelete();
            $table->string('gateway', 30);
            $table->string('gateway_order_id')->index();
            $table->string('gateway_payment_id')->nullable()->index();
            $table->string('gateway_signature')->nullable();
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('INR');
            $table->enum('status', ['created', 'success', 'failed'])->default('created');
            $table->json('gateway_response')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->unique(['gateway', 'gateway_payment_id']);
        });

        // --------------------------------------------------------------
        // Recurring donations
        // --------------------------------------------------------------
        Schema::create('recurring_donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donor_id')->constrained('users')->cascadeOnDelete();
            $table->string('gateway', 30);
            $table->string('subscription_id')->index();
            $table->decimal('amount', 12, 2);
            $table->string('frequency', 20)->default('monthly');
            $table->foreignId('cause_id')->nullable()->constrained('causes')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('campaigns')->nullOnDelete();
            $table->enum('status', ['active', 'paused', 'cancelled', 'failed', 'completed'])->default('active');
            $table->date('start_date');
            $table->date('next_payment_date')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();
        });

        // --------------------------------------------------------------
        // Volunteers
        // --------------------------------------------------------------
        Schema::create('volunteers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name', 150);
            $table->string('email');
            $table->string('phone', 20);
            $table->string('city', 100)->nullable();
            $table->string('occupation', 150)->nullable();
            $table->json('interests')->nullable();
            $table->string('availability', 100)->nullable();
            $table->text('message')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected', 'inactive'])->default('pending');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
            $table->index('status');
        });

        // --------------------------------------------------------------
        // Fundraisers
        // --------------------------------------------------------------
        Schema::create('fundraisers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->text('description')->nullable();
            $table->decimal('goal_amount', 12, 2)->default(0);
            $table->decimal('raised_amount', 12, 2)->default(0);
            $table->string('image')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('status', 20)->default('draft');
            $table->enum('approval_status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'approval_status']);
        });

        // --------------------------------------------------------------
        // Support requests ("Need Help")
        // --------------------------------------------------------------
        Schema::create('support_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_number', 30)->unique();
            $table->string('name', 150);
            $table->string('phone', 20);
            $table->string('email')->nullable();
            $table->string('location', 200)->nullable();
            $table->string('support_type', 50);
            $table->text('description');
            $table->string('attachment')->nullable();
            $table->enum('status', ['pending', 'under_review', 'approved', 'rejected', 'in_progress', 'completed'])
                ->default('pending');
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'support_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_requests');
        Schema::dropIfExists('fundraisers');
        Schema::dropIfExists('volunteers');
        Schema::dropIfExists('recurring_donations');
        Schema::dropIfExists('payment_transactions');
        Schema::dropIfExists('donations');
    }
};
