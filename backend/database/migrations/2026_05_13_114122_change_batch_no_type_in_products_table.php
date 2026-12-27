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
        DB::statement("
        ALTER TABLE products
        ALTER COLUMN \"batchNo\"
        TYPE BOOLEAN
        USING (
            CASE
                WHEN LOWER(COALESCE(\"batchNo\", '')) IN ('true', '1', 'yes', 'y', 'on') THEN true
                ELSE false
            END
        )
    ");

    DB::statement("
        ALTER TABLE products
        ALTER COLUMN \"batchNo\"
        SET DEFAULT false
    ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("
        ALTER TABLE products
        ALTER COLUMN \"batchNo\"
        DROP DEFAULT
    ");

    DB::statement("
        ALTER TABLE products
        ALTER COLUMN \"batchNo\"
        TYPE VARCHAR(255)
        USING (
            CASE
                WHEN \"batchNo\" = true THEN 'true'
                ELSE 'false'
            END
        )
    ");
    }
};
