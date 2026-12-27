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
    Schema::create('t_trips', function (Blueprint $table) {
      $table->id();

      // -------- Company --------
      $table->bigInteger('companyId')->nullable();

      // -------- Booking basics --------
      $table->string('tripType', 64)->nullable()->index();             // Example: "Feed Sale/Feed Transfer /Chicks Sale/Egg Sale/Company Pick & Drop / Outside"
      $table->string('voucherNumber', 64)->nullable()->index();        // Example: "VCH-2025-00123"
      $table->string('challanNumber', 64)->nullable()->index();        // Example: "CHLN-02456"
      $table->string('tripTitle', 255)->nullable();                    // Example: "Feed delivery to Dhaka North"
      $table->string('orderNo', 64)->nullable();                       // Example: "ORD-78965"
      $table->string('gatePassNo', 64)->nullable();                    // Example: "GP-445"

      // -------- Timing --------
      $table->timestamp('startDateTime')->nullable();                  // Example: "2025-10-24 08:30:00"
      $table->timestamp('unloadDateTime')->nullable();                 // Example: "2025-10-26 14:10:00"

      // -------- Points summary (details stored in tr_trip_points) --------
      $table->jsonb('loadPointIds')->nullable();                       // Example: [1,2]
      $table->jsonb('unloadPointIds')->nullable();                     // Example: [4,5]

      // -------- Vehicle arrangement --------
      $table->enum('vehicleArrangement', ['ownVehicle', 'fromMarket'])
        ->default('ownVehicle')->index();
      $table->bigInteger('vehicleId')->nullable();                     // FK → t_vehicles
      $table->string('outsideVehicleType')->nullable();               // FK → vendor table
      $table->string('outsideVehicleSize')->nullable();               // FK → vendor table
      $table->string('vehicleNumber', 64)->nullable();
      $table->string('outsideDriverInfo')->nullable();
      $table->string('outsideHelperInfo')->nullable();
      $table->decimal('tripSuspensAmount', 12, 3)->default(0);

      // -------- Crew --------
      $table->bigInteger('driverId')->nullable();                      // FK → employees
      $table->bigInteger('helperId')->nullable();                      // FK → employees/helpers

      // -------- Cargo --------
      $table->text('goods')->nullable();                               // Example: "Broiler Feed 50kg Bags"
      $table->decimal('qty', 12, 3)->default(0);
      $table->unsignedBigInteger('unitId')->nullable();                // Example: 1 → kg
      // Example: "30 boxes"
      $table->jsonb('productIds')->nullable();                         // Example: [1,2]

      // -------- Buyer / Reference --------
      $table->string('customerId', 128)->nullable();                   // Example: "Alim Traders"
      $table->string('customerName', 128)->nullable();                 // Example: "Mr. Hasan"
      $table->string('referencePhone', 32)->nullable();                // Example: "01712-334455"

      // -------- Supplier --------
      $table->string('supplierId', 128)->nullable();                   // Example: "Agro Foods Ltd."

      // -------- Notes & accounting --------
      $table->longText('note')->nullable();                                // Example: "Delay due to traffic"

      // -------- Bill summaries --------
      $table->decimal('totalSupplierBill', 14, 2)->default(0);
      $table->decimal('totalCustomerBill', 14, 2)->default(0);

      // -------- Status --------
      $table->bigInteger('crBy')->nullable();
      $table->bigInteger('appBy')->nullable();
      $table->enum('status', ['draft', 'booked', 'inTransit', 'delivered', 'cancelled', 'archived'])
        ->default('draft')->index();

      // -------- Audit fields --------
      $table->unsignedBigInteger('createdBy')->nullable();
      $table->unsignedBigInteger('updatedBy')->nullable();

      // -------- Timestamps --------
      $table->timestamps();
      $table->softDeletes();

      // -------- Indexes --------
      $table->index(['companyId', 'status']);
    });
  }

  /**
   * Reverse the migrations.
   */
  public function down(): void
  {
    Schema::dropIfExists('t_trips');
  }
};
