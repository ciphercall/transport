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
        Schema::create('t_vehicle_kmpl_details', function (Blueprint $table) {
            $table->bigIncrements('id');

            // 🔗 Parent KMPL Set
            $table->foreignId('kmpl_set_id')
                ->constrained('t_vehicle_kmpl_sets')
                ->cascadeOnDelete();

            // 🛢 Fuel Type-wise standard mileage
            $table->string('fuel_type', 32)
                ->comment('Diesel / Petrol / Octane / CNG / LPG / Electric ...');

            $table->decimal('standard_kmpl', 10, 2)
                ->comment('Standard KMPL for this fuel type');

            $table->boolean('is_active')
                ->default(true)
                ->comment('If false, this fuel standard is no longer active');

            // 🔍 Useful index
            $table->index(['kmpl_set_id', 'fuel_type']);

            // 🕒 Timestamps
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')
                ->useCurrent()
                ->useCurrentOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_vehicle_kmpl_details');
    }
};
