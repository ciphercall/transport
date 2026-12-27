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
        Schema::table('trip_fuel_details', function (Blueprint $table) {
            $table->unsignedBigInteger('settlement_id')->nullable()->after('total_amount');
            $table->timestamp('settled_at')->nullable()->after('settlement_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trip_fuel_details', function (Blueprint $table) {
            $table->dropColumn([
                'settlement_id',
                'settled_at',
            ]);
        });
    }
};