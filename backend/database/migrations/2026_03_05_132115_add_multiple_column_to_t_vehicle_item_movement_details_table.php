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
        Schema::table('t_vehicle_item_movement_details', function (Blueprint $table) {
            $table->bigInteger('subCategoryId')->after('remarks')->nullable()->index();
            $table->bigInteger('childCategoryId')->after('subCategoryId')->nullable()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicle_item_movement_details', function (Blueprint $table) {
            $table->dropColumn('subCategoryId');
            $table->dropColumn('childCategoryId');
        });
    }
};
