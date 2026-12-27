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
        Schema::table('feed_receive_details', function (Blueprint $table) {
            $table->bigInteger('unitId')->after('oldProductId')->nullable()->index();
            $table->string('sn')->after('unitId')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('feed_receive_details', function (Blueprint $table) {
            $table->dropColumn('unitId');
            $table->dropColumn('sn');
        });
    }
};