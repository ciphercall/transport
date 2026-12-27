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
    Schema::table('t_fuel_issues', function (Blueprint $table) {

        DB::statement('ALTER TABLE t_fuel_issues DROP COLUMN issue_type');

        // new string column add
        $table->string('issue_type')->nullable()->after('odometer');
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_fuel_issues', function (Blueprint $table) {
            // string column drop
            DB::statement('ALTER TABLE t_fuel_issues DROP COLUMN issue_type');

            // enum add
            $table->enum('issue_type', ['regular', 'emergency'])
                  ->default('regular');
        });
    }
};