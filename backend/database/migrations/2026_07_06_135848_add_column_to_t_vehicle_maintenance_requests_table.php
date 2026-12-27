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
        Schema::table('t_vehicle_maintenance_requests', function (Blueprint $table) {
            $table->decimal('maintenanceOdometer',12, 3)->default(0)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicle_maintenance_requests', function (Blueprint $table) {
            $table->dropColumn('maintenanceOdometer');
        });
    }
};