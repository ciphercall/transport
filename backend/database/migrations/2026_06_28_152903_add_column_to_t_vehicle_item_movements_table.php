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
        Schema::table('t_vehicle_item_movements', function (Blueprint $table) {
            $table->jsonb('productType')->nullable()->after('trx_type');
            $table->bigInteger('mechanic_id')->after('productType')->nullable()->index();
            $table->bigInteger('issue_type')->after('mechanic_id')->nullable()->index();
            $table->jsonb('return_type')->nullable()->after('issue_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicle_item_movements', function (Blueprint $table) {
            $table->dropColumn('productType');
            $table->dropColumn('mechanic_id');
            $table->dropColumn('issue_type');
            $table->dropColumn('return_type');
        });
    }
};
