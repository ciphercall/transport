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
        Schema::table('t_trips', function (Blueprint $table) {
            $table->decimal('tank_capacity', 12, 2)->nullable()->after('tripSuspensAmount');
            $table->decimal('opening_fuel_qty', 12, 2)->default(0)->after('tank_capacity');
            $table->boolean('opening_fuel_is_full')->default(true)->after('opening_fuel_qty');

            //status add
            $table->decimal('closing_fill_qty', 12, 2)->default(0)->after('opening_fuel_is_full');
            $table->decimal('closing_remaining_qty', 12, 2)->default(0)->after('closing_fill_qty');

            $table->decimal('trip_fuel_consumed_qty', 12, 2)->default(0)->after('closing_remaining_qty');
            $table->decimal('trip_fuel_avg_rate', 14, 4)->default(0)->after('trip_fuel_consumed_qty');
            $table->decimal('trip_fuel_total_cost', 14, 2)->default(0)->after('trip_fuel_avg_rate');

            $table->decimal('trip_km', 12, 2)->default(0)->after('trip_fuel_total_cost');
            $table->decimal('avg_mileage', 12, 4)->default(0)->after('trip_km');

            $table->string('fuel_calc_method', 32)->default('full_to_full')->after('avg_mileage');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_trips', function (Blueprint $table) {
            $columns = [
                'tank_capacity',
                'opening_fuel_qty',
                'opening_fuel_is_full',
                'closing_fill_qty',
                'closing_remaining_qty',
                'trip_fuel_consumed_qty',
                'trip_fuel_avg_rate',
                'trip_fuel_total_cost',
                'trip_km',
                'avg_mileage',
                'fuel_calc_method',
            ];

            foreach ($columns as $column) {
                if (Schema::hasColumn('t_trips', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
