<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicle_fuel_balances', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('vehicle_id');
            $table->unsignedBigInteger('fuel_id');

            $table->decimal('current_qty', 14, 2)->default(0);
            $table->decimal('avg_rate', 14, 4)->default(0);
            $table->decimal('total_value', 14, 2)->default(0);

            $table->unsignedBigInteger('last_trip_id')->nullable();
            $table->unsignedBigInteger('last_issue_id')->nullable();
            $table->unsignedBigInteger('last_external_fuel_detail_id')->nullable();

            $table->string('status', 32)->default('active');
            $table->timestamps();

            $table->unique(['vehicle_id', 'fuel_id'], 'uq_vehicle_fuel_balances_vehicle_fuel');
            $table->index(['vehicle_id', 'status'], 'idx_vehicle_fuel_balances_vehicle_status');
            $table->index(['fuel_id', 'status'], 'idx_vehicle_fuel_balances_fuel_status');
            $table->index(['last_trip_id'], 'idx_vehicle_fuel_balances_last_trip');
            $table->index(['status', 'id'], 'idx_vehicle_fuel_balances_status_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicle_fuel_balances');
    }
};