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
        /*
        |--------------------------------------------------------------------------
        | PostgreSQL enum/check constraint update
        |--------------------------------------------------------------------------
        | Laravel enum usually creates a CHECK constraint in PostgreSQL.
        | So we drop old constraint and add new one with reserved.
        */

        DB::statement("
            ALTER TABLE inventory_serials
            DROP CONSTRAINT IF EXISTS inventory_serials_status_check
        ");

        DB::statement("
            ALTER TABLE inventory_serials
            ADD CONSTRAINT inventory_serials_status_check
            CHECK (
                status IN (
                    'in_stock',
                    'reserved',
                    'issued',
                    'returned',
                    'warranty_claimed',
                    'scrapped'
                )
            )
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Before removing reserved from allowed status,
        | convert reserved serials back to in_stock.
        |--------------------------------------------------------------------------
        */
        DB::statement("
            UPDATE inventory_serials
            SET status = 'in_stock'
            WHERE status = 'reserved'
        ");

        DB::statement("
            ALTER TABLE inventory_serials
            DROP CONSTRAINT IF EXISTS inventory_serials_status_check
        ");

        DB::statement("
            ALTER TABLE inventory_serials
            ADD CONSTRAINT inventory_serials_status_check
            CHECK (
                status IN (
                    'in_stock',
                    'issued',
                    'returned',
                    'warranty_claimed',
                    'scrapped'
                )
            )
        ");
    }
};