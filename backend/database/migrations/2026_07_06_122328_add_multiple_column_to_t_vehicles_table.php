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
        Schema::table('t_vehicles', function (Blueprint $table) {
            $table->bigInteger('driverId')->nullable()->after('totalFuel');
            $table->bigInteger('helperId')->nullable()->after('driverId');
            $table->decimal('rent', 14, 2)->nullable()->after('helperId');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicles', function (Blueprint $table) {
            $table->dropColumn('driverId');
            $table->dropColumn('helperId');
            $table->dropColumn('rent');

        });
    }
};
