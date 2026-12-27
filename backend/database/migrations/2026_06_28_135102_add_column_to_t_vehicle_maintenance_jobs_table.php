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
        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            $table->bigInteger('driver_id')->nullable()->after('productType');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            $table->dropColumn('driver_id');
        });
    }
};
