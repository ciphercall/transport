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
        Schema::table('sectors', function (Blueprint $table) {
            // HRM owns this code. Existing rows stay null until the first sync
            // matches them by name; never backfill from the local id.
            $table->unsignedBigInteger('sectorCode')->nullable()->after('id');
            $table->timestamp('synced_at')->nullable();
            $table->string('source', 32)->nullable();

            $table->unique('sectorCode', 'sectors_sectorcode_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sectors', function (Blueprint $table) {
            $table->dropUnique('sectors_sectorcode_unique');
            $table->dropColumn(['synced_at', 'source', 'sectorCode']);
        });
    }
};
