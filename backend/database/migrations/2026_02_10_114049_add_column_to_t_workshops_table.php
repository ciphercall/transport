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
        Schema::table('t_workshops', function (Blueprint $table) {
            $table->bigInteger('sector_id')->after('company_id')->nullable()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_workshops', function (Blueprint $table) {
            $table->dropColumn('sector_id');
        });
    }
};