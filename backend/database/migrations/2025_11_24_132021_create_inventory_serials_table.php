<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_serials', function (Blueprint $t) {
            $t->bigIncrements('id');

            // Foreign Keys
            $t->bigInteger('product_id')->index();

            $t->string('batch_id')
                ->nullable()->index();

            $t->bigInteger('sector_id')
                ->nullable()->index();

            // Serial & Barcode
            $t->string('serial_no', 128)->unique()->index();
            $t->string('barcode_no', 128)->nullable()->unique()->index();

            // Dates
            $t->date('purchase_date')->nullable();
            $t->date('activation_date')->nullable();
            $t->date('expiry_date')->nullable(); // calculated from warranty_months

            // Status enum
            $t->enum('status', [
                'in_stock',
                'issued',
                'returned',
                'warranty_claimed',
                'scrapped'
            ])->default('in_stock');

            // Relations: issued vehicle & warranty claim
            $t->foreignId('issued_vehicle_id')
                ->nullable()
                ->constrained('t_vehicles')
                ->nullOnDelete();

            $t->bigInteger('warranty_claim_id')
                ->nullable();
                // ->constrained('warranty_claims')
                //->nullOnDelete();

            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_serials');
    }
};
