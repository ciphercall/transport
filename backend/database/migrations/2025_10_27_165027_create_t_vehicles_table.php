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
        Schema::create('t_vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('tVehicleNo', 20)->unique()->nullable();
            $table->bigInteger('companyId')->nullable()->index();
            $table->bigInteger('vehicleTypeId')->nullable()->index();
            $table->bigInteger('gpsDeviceId')->nullable()->index();
            $table->bigInteger('vehicleModelId')->nullable()->index();
            $table->string('vehicleSize')->nullable();
            $table->string('vehicleCc')->nullable();
            $table->date('purchaseDate')->nullable()->index();
            $table->string('regNo', 64)->nullable()->unique();
            $table->string('numberPlate', 64)->nullable()->unique();
            $table->string('chassisNumber', 64)->nullable()->unique();
            $table->string('engineNo', 64)->nullable()->unique();
            $table->string('color', 32)->nullable();
            $table->string('tyreSize', 52)->nullable();
            $table->enum('ownership', ['owned', 'leased', 'rented', 'contract', 'others'])->default('owned')->nullable();
            $table->string('simNumber', 32)->nullable();
            $table->string('bodyType', 52)->nullable();
            $table->decimal('capacity', 12, 3)->nullable();
            $table->enum('capacityUnit', ['kg', 'ton', 'litre', 'bag'])->default('kg')->nullable();
            $table->jsonb('fuelType')->nullable();
            $table->decimal('fuelTankCapacity', 10, 2)->nullable();
            $table->enum('odometerUnit', ['km', 'mile'])->default('km')->nullable();
            $table->bigInteger('currentOdometer')->default(0)->nullable();
            $table->longText('fuelTypeDetails')->nullable(); // body_type, notes, etc.
            $table->longText('notes')->nullable();
            $table->bigInteger('crBy')->nullable();
            $table->bigInteger('appBy')->nullable();
            $table->enum('status', ['active', 'maintenance', 'inactive', 'retired'])->default('active')->nullable()->index();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_vehicles');
    }
};
