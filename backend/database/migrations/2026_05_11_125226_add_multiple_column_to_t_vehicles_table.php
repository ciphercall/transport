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
            $table->decimal('totalKm', 15, 2)->nullable()->after('status');
            $table->decimal('totalExp', 15, 2)->nullable()->after('totalKm');
            $table->decimal('totalFuel', 15, 2)->nullable()->after('totalExp');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicles', function (Blueprint $table) {
            $table->dropColumn('totalKm');
            $table->dropColumn('totalExp');
            $table->dropColumn('totalFuel');
        });
    }
};
