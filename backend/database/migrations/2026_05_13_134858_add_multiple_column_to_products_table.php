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
        Schema::table('products', function (Blueprint $table) {
            $table->bigInteger('inventoryLedgerId')->nullable()->after('oldProductName');
            $table->bigInteger('expenseLedgerId')->nullable()->after('inventoryLedgerId');
            $table->bigInteger('salesLedgerId')->nullable()->after('expenseLedgerId');
            $table->bigInteger('cogsLedgerId')->nullable()->after('salesLedgerId');
            $table->bigInteger('assetLedgerId')->nullable()->after('cogsLedgerId');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('inventoryLedgerId');
            $table->dropColumn('expenseLedgerId');
            $table->dropColumn('salesLedgerId');
            $table->dropColumn('cogsLedgerId');
            $table->dropColumn('assetLedgerId');
        });
    }
};