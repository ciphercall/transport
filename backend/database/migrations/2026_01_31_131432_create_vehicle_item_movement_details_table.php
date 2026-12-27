<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('t_vehicle_item_movement_details', function (Blueprint $table) {
            $table->bigIncrements('id');

            $table->unsignedBigInteger('movement_id')->index();
            $table->unsignedBigInteger('product_id')->index();
            $table->enum('part_type', ['new', 'reconditon', 'used', 'other'])
            ->default('new');
            // qty-based
            $table->decimal('qty', 12, 2)->default(0);

            // costing (reporting এর জন্য)
            $table->decimal('unit_cost', 14, 2)->nullable();
            $table->decimal('total_cost', 14, 2)->nullable();

            // batch/serial support
            $table->string('batch_no', 128)->nullable()->index();
            $table->unsignedBigInteger('serial_id')->nullable()->index(); // inventory_serials.id

            // link to maintenance part row (যাতে job parts থেকে trace করা যায়)
            $table->unsignedBigInteger('maintenance_part_id')->nullable()->index(); // t_vehicle_maintenance_parts.id

            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->foreign('movement_id')->references('id')->on('t_vehicle_item_movements')->cascadeOnDelete();
            $table->foreign('product_id')->references('id')->on('products')->restrictOnDelete();
            $table->foreign('serial_id')->references('id')->on('inventory_serials')->nullOnDelete();
            $table->foreign('maintenance_part_id')->references('id')->on('t_vehicle_maintenance_parts')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('t_vehicle_item_movement_lines');
    }
};
