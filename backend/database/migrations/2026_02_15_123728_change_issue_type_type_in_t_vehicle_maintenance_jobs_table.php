<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // If default ছিল '' বা text, remove it
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_jobs
            ALTER COLUMN issue_type DROP DEFAULT
        ");

        // Optional: নিশ্চিত করতে nullable থাকে
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_jobs
            ALTER COLUMN issue_type DROP NOT NULL
        ");

        // Convert to BIGINT and wipe old string data (set all to NULL)
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_jobs
            ALTER COLUMN issue_type TYPE BIGINT
            USING NULL::BIGINT
        ");

        // Index (optional but recommended)
        DB::statement("
            CREATE INDEX IF NOT EXISTS idx_t_vehicle_maintenance_jobs_issue_type
            ON t_vehicle_maintenance_jobs(issue_type)
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE t_vehicle_maintenance_jobs
            ALTER COLUMN issue_type TYPE VARCHAR(255)
            USING issue_type::VARCHAR
        ");

        DB::statement("
            DROP INDEX IF EXISTS idx_t_vehicle_maintenance_jobs_issue_type
        ");
    }
};
