<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Optional: backup invalid values before cast
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ADD COLUMN IF NOT EXISTS issue_type_raw VARCHAR(255)
        ");

        DB::statement("
            UPDATE t_vehicle_maintenance_requests
            SET issue_type_raw = issue_type
            WHERE issue_type IS NOT NULL
              AND (btrim(issue_type) = '' OR btrim(issue_type) !~ '^[0-9]+$')
        ");

        // drop problematic default like ''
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
                    WHEN btrim(issue_type) = '' THEN NULL
                    WHEN btrim(issue_type) ~ '^[0-9]+$' THEN btrim(issue_type)::BIGINT
                    ELSE NULL
                END
            )
        ");

        DB::statement("
            CREATE INDEX IF NOT EXISTS idx_t_vehicle_maintenance_requests_issue_type
            ON t_vehicle_maintenance_requests(issue_type)
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_requests
            ALTER COLUMN issue_type TYPE VARCHAR(255)
            USING issue_type::VARCHAR
        ");

        DB::statement("
            DROP INDEX IF EXISTS idx_t_vehicle_maintenance_requests_issue_type
        ");
    }
};
