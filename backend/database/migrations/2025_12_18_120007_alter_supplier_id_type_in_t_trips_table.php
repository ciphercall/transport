<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('
            ALTER TABLE "t_trips"
            ALTER COLUMN "supplierId" TYPE BIGINT
            USING "supplierId"::BIGINT
        ');

        Schema::table('t_trips', function (Blueprint $table) {
            $table->index('supplierId', 't_trips_supplierId_index');
        });
    }

    public function down(): void
    {
        Schema::table('t_trips', function (Blueprint $table) {
            $table->dropIndex('t_trips_supplierId_index');
        });

        DB::statement('
            ALTER TABLE "t_trips"
            ALTER COLUMN "supplierId" TYPE VARCHAR(128)
            USING "supplierId"::TEXT
        ');
    }
};
