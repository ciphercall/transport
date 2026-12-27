<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('t_store_request_details', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('store_request_id')->nullable()->index();
            $table->unsignedBigInteger('product_id')->nullable()->index();
            $table->unsignedBigInteger('unit_id')->nullable()->index();

            // vehicle / job / workshop_stock / emergency
            $table->string('request_for_type', 30)->nullable()->index();

            $table->unsignedBigInteger('vehicle_id')->nullable()->index();
            $table->unsignedBigInteger('maintenance_job_id')->nullable()->index();

            $table->decimal('requested_qty', 15, 2)->nullable()->default(0);
            $table->decimal('approved_qty', 15, 2)->nullable()->default(0);
            $table->decimal('issued_qty', 15, 2)->nullable()->default(0);
            $table->decimal('received_qty', 15, 2)->nullable()->default(0);
            $table->decimal('pending_qty', 15, 2)->nullable()->default(0);
            $table->decimal('reserved_qty', 15, 2)->nullable()->default(0);

            $table->decimal('stock_on_hand_at_request', 15, 2)->nullable()->default(0);
            $table->decimal('estimated_unit_cost', 15, 2)->nullable()->default(0);

            $table->boolean('is_serial_required')->default(false);
            $table->boolean('is_batch_required')->default(false);

            $table->longText('reason_note')->nullable();
            $table->longText('technical_note')->nullable();

            // pending / approved / partially_issued / issued / closed / rejected
            $table->string('status', 30)->nullable()->default('pending')->index();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_store_request_details');
    }
};
