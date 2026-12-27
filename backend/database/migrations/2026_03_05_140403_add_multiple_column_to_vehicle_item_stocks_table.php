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
        Schema::table('vehicle_item_stocks', function (Blueprint $table) {
            $table->decimal('unitCost', 12, 2)->after('qty')->nullable();
            $table->string('batchNo')->after('unitCost')->nullable()->index();

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('vehicle_item_stocks', function (Blueprint $table) {
            $table->dropColumn('unitCost');
            $table->dropColumn('batchNo');
        });
    }
};