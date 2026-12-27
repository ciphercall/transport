<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {

        DB::statement('ALTER TABLE t_trips DROP CONSTRAINT IF EXISTS t_trips_status_check');

        DB::statement("
            ALTER TABLE t_trips
            ADD CONSTRAINT t_trips_status_check
            CHECK (
                status IN (
                    'draft',
                    'booked',
                    'inTransit',
                    'delivered',
                    'cancelled',
                    'archived',
                    'settled'
                )
            )
        ");
    }

    public function down(): void
    {

        DB::statement("
            UPDATE t_trips
            SET status = 'delivered'
            WHERE status = 'settled'
        ");

        DB::statement('ALTER TABLE t_trips DROP CONSTRAINT IF EXISTS t_trips_status_check');

        DB::statement("
            ALTER TABLE t_trips
            ADD CONSTRAINT t_trips_status_check
            CHECK (
                status IN (
                    'draft',
                    'booked',
                    'inTransit',
                    'delivered',
                    'cancelled',
                    'archived'
                )
            )
        ");
    }
};
