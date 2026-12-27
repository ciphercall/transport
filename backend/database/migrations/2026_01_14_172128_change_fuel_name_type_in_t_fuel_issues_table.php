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
        ALTER TABLE t_fuel_issues
        ALTER COLUMN fuel_name
        TYPE BIGINT
        USING fuel_name::bigint
    ");

        Schema::table('t_fuel_issues', function (Blueprint $table) {
            $table->bigInteger('fuel_name')->nullable()->index()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("
        ALTER TABLE t_fuel_issues
        ALTER COLUMN fuel_name
        TYPE VARCHAR(255)
        USING fuel_name::varchar
    ");

        Schema::table('t_fuel_issues', function (Blueprint $table) {
            $table->string('fuel_name')->nullable()->change();
        });
    }
};
