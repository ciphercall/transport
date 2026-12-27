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
        Schema::table('trip_customer_bills', function (Blueprint $table) {
            $table->string('tripType')->after('amount')->nullable();
            $table->string('phoneNumber')->after('tripType')->nullable();
            $table->jsonb('loadPointIds')->after('phoneNumber')->nullable();
            $table->jsonb('unloadPointIds')->after('loadPointIds')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trip_customer_bills', function (Blueprint $table) {
            $table->dropColumn('tripType');
            $table->dropColumn('phoneNumber');
            $table->dropColumn('loadPointIds');
            $table->dropColumn('unloadPointIds');
        });
    }
};