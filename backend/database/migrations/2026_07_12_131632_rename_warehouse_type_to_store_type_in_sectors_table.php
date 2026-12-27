<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasColumn('sectors', 'warehouseType') && !Schema::hasColumn('sectors', 'storeType')) {
            DB::statement('ALTER TABLE sectors RENAME COLUMN "warehouseType" TO "storeType"');
        }

        if (!Schema::hasColumn('sectors', 'storeType')) {
            DB::statement('ALTER TABLE sectors ADD COLUMN "storeType" VARCHAR(255) NULL');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('sectors', 'storeType') && !Schema::hasColumn('sectors', 'warehouseType')) {
            DB::statement('ALTER TABLE sectors RENAME COLUMN "storeType" TO "warehouseType"');
        }
    }
};