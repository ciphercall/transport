<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            DB::statement('ALTER TABLE t_vehicle_maintenance_jobs ALTER COLUMN "mechanic_id" TYPE BIGINT USING "mechanic_id"::bigint');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            DB::statement('ALTER TABLE t_vehicle_maintenance_jobs ALTER COLUMN "mechanic_id" TYPE VARCHAR USING "mechanic_id"::VARCHAR');
        });
    }
};
