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
        Schema::create('trip_fuel_details', function (Blueprint $table) {
            $table->id();
            $table->string('voucher_no', 64)->nullable();
            $table->bigInteger('trip_id')->nullable()->index();
            $table->bigInteger('vehicle_id')->nullable()->index();
            $table->bigInteger('driver_id')->nullable()->index();
            $table->unsignedBigInteger('head_id')->nullable();
            $table->bigInteger('fuel_id')->nullable()->index();
            $table->date('fuel_date')->nullable()->index();
            $table->decimal('fuel_qty', 10, 2)->nullable();
            $table->double('unit_price')->nullable();
            $table->double('total_amount')->nullable();
            $table->decimal('odometer', 12, 2)->nullable();
            $table->string('source_type', 32)->default('external_pump');
            $table->string('payment_source', 32)->nullable();
            $table->string('note')->nullable();
            $table->bigInteger('crBy')->nullable();
            $table->bigInteger('appBy')->nullable();
            $table->string('status')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trip_fuel_details');
    }
};