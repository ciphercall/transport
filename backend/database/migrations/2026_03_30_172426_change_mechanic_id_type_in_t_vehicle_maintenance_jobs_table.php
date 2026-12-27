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
        DB::statement("
        ALTER TABLE t_vehicle_maintenance_jobs
        ALTER COLUMN mechanic_id
        TYPE BIGINT
        USING mechanic_id::bigint
    ");

        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            $table->bigInteger('mechanic_id')->nullable()->index()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("
        ALTER TABLE t_vehicle_maintenance_jobs
        ALTER COLUMN mechanic_id
        TYPE VARCHAR(255)
        USING mechanic_id::varchar
    ");

        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            $table->string('mechanic_id')->nullable()->change();
        });
    }
};