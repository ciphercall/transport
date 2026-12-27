<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Backup old issue_type value
        |--------------------------------------------------------------------------
        */
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ADD COLUMN IF NOT EXISTS issue_type_old BIGINT
        ");

        DB::statement("
            UPDATE t_vehicle_maintenance_requests
            SET issue_type_old = issue_type
            WHERE issue_type IS NOT NULL
              AND issue_type_old IS NULL
        ");

        /*
        |--------------------------------------------------------------------------
        | Drop old bigint index if exists
        |--------------------------------------------------------------------------
        */
        DB::statement("
            DROP INDEX IF EXISTS idx_t_vehicle_maintenance_requests_issue_type
        ");

        /*
        |--------------------------------------------------------------------------
        | Change bigint to jsonb
        |--------------------------------------------------------------------------
        | Old:
        |   issue_type = 5
        |
        | New:
        |   issue_type = [5]
        |
        | NULL হলে [] হবে।
        */
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ALTER COLUMN issue_type DROP DEFAULT
        ");

        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ALTER COLUMN issue_type TYPE JSONB
            USING (
                CASE
                    WHEN issue_type IS NULL THEN '[]'::jsonb
                    ELSE jsonb_build_array(issue_type)
                END
            )
        ");

        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ALTER COLUMN issue_type SET DEFAULT '[]'::jsonb
        ");

        /*
        |--------------------------------------------------------------------------
        | JSONB index
        |--------------------------------------------------------------------------
        | Later filter/search -> help
        */
        DB::statement("
            CREATE INDEX IF NOT EXISTS idx_t_vehicle_maintenance_requests_issue_type_jsonb
            ON t_vehicle_maintenance_requests
            USING GIN (issue_type)
        ");
    }

    public function down(): void
    {
        DB::statement("
            DROP INDEX IF EXISTS idx_t_vehicle_maintenance_requests_issue_type_jsonb
        ");

        /*
        |--------------------------------------------------------------------------
        | Rollback
        |--------------------------------------------------------------------------
        */
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ALTER COLUMN issue_type DROP DEFAULT
        ");

        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ALTER COLUMN issue_type TYPE BIGINT
            USING (
                CASE
                    WHEN issue_type IS NULL THEN NULL
                    WHEN jsonb_typeof(issue_type) = 'array'
                         AND jsonb_array_length(issue_type) > 0
                    THEN (issue_type->>0)::BIGINT
                    ELSE NULL
                END
            )
        ");

        DB::statement("
            CREATE INDEX IF NOT EXISTS idx_t_vehicle_maintenance_requests_issue_type
            ON t_vehicle_maintenance_requests(issue_type)
        ");
    }
};