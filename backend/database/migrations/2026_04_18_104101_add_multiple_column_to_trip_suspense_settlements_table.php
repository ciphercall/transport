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
            $table->unsignedBigInteger('payable_id')->nullable()->after('used_total');
            $table->unsignedBigInteger('receivable_id')->nullable()->after('payable_id');

            $table->foreign('payable_id')->references('id')->on('account_ledger_name')->nullOnDelete();
            $table->foreign('receivable_id')->references('id')->on('account_ledger_name')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trip_suspense_settlements', function (Blueprint $table) {
            $table->dropForeign(['payable_id']);
            $table->dropForeign(['receivable_id']);

            $table->dropColumn([
                'payable_id',
                'receivable_id',
            ]);
        });
    }
};
