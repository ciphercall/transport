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
        Schema::table('trip_suspense_settlements', function (Blueprint $table) {
            $table->decimal('fuel_total', 15, 2)->default(0)->after('app_by');
            $table->decimal('used_total', 15, 2)->default(0)->after('fuel_total');
            $table->decimal('cash_return_received', 15, 2)->default(0)->after('used_total');
            $table->decimal('cash_paid_to_driver', 15, 2)->default(0)->after('cash_return_received');
            $table->decimal('driver_due_carried', 15, 2)->default(0)->after('cash_paid_to_driver');
            $table->decimal('driver_payable_carried', 15, 2)->default(0)->after('driver_due_carried');
            $table->timestamp('approved_at')->nullable()->after('driver_payable_carried');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trip_suspense_settlements', function (Blueprint $table) {
            $table->dropColumn([
                'fuel_total',
                'used_total',
                'cash_return_received',
                'cash_paid_to_driver',
                'driver_due_carried',
                'driver_payable_carried',
                'approved_at',
            ]);
        });
    }
};
