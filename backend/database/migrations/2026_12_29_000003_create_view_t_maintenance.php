<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("
            CREATE VIEW view_t_maintenance AS
            SELECT
                -- ================= JOB =================
                j.\"id\" AS \"jobId\",

                j.\"maintenance_request_id\" AS \"maintenanceRequestId\",
                mr.\"requested_parts\" AS \"maintenanceRequestParts\",

                j.\"workshop_id\",
                w.\"workshop_name\" AS \"workshopName\",

                j.\"vehicle_id\",
                v.\"tVehicleNo\" AS \"vehicleNo\",

                j.\"sector_id\",
                s.\"name\" AS \"sectorName\",

                j.\"job_date\",
                j.\"job_no\",
                j.\"job_title\",
                j.\"job_description\",

                -- Costing
                j.\"labor_cost\",
                j.\"parts_cost\",
                j.\"other_cost\",
                j.\"discount\",
                j.\"tax\",
                j.\"grand_total\",

                -- issue_type is now JSONB array
                j.\"issue_type\",
                COALESCE(issue_data.\"issueTypeName\", '') AS \"issueTypeName\",
                COALESCE(issue_data.\"issueTypeDetails\", '[]'::jsonb) AS \"issueTypeDetails\",

                j.\"mechanic_id\",
                mech.\"employeeName\" AS \"mechanicName\",

                j.\"driver_id\",
                dri.\"employeeName\" AS \"driverName\",

                j.\"performed_by\",
                perf.\"tradeName\" AS \"performedByName\",

                j.\"job_type\",
                j.\"status\",

                j.\"cr_by\",
                cr.\"name\" AS \"createdByName\",

                j.\"auth_by\",
                auth.\"name\" AS \"authorizedByName\",

                j.\"app_by\",
                app.\"name\" AS \"approvedByName\",

                j.\"created_at\" AS \"jobCreatedAt\",
                j.\"updated_at\" AS \"jobUpdatedAt\",
                j.\"deleted_at\" AS \"jobDeletedAt\",

                -- ================= PARTS =================
                p.\"id\" AS \"partRowId\",
                p.\"maintenance_job_id\" AS part_mJobId,
                p.\"part_id\",
                pt.\"productName\" AS \"partNameRef\",

                p.\"part_name\",
                p.\"part_type\",
                p.\"unit\",
                p.\"quantity\",
                p.\"batch_no\",

                p.\"unit_price\",
                p.\"total_price\",

                p.\"source\",
                p.\"is_warranty\",
                p.\"remarks\",

                p.\"subCategoryId\",
                sc.\"subCategoryName\" AS \"subCategoryName\",
                p.\"childCategoryId\",
                cc.\"childCategoryName\" AS \"childCategoryName\",

                p.\"created_at\" AS \"partCreatedAt\",
                p.\"updated_at\" AS \"partUpdatedAt\",
                p.\"deleted_at\" AS \"partDeletedAt\"

            FROM \"t_vehicle_maintenance_jobs\" j

            -- Maintenance Request
            LEFT JOIN \"t_vehicle_maintenance_requests\" mr
                ON mr.\"id\" = j.\"maintenance_request_id\"

            -- Workshop
            LEFT JOIN \"t_workshops\" w ON w.\"id\" = j.\"workshop_id\"

            -- Vehicle
            LEFT JOIN \"t_vehicles\" v ON v.\"id\" = j.\"vehicle_id\"

            -- Sector
            LEFT JOIN \"sectors\" s ON s.\"id\" = j.\"sector_id\"

            -- Issue Types from JSONB array
            LEFT JOIN LATERAL (
                SELECT
                    string_agg(it.\"name\", ', ' ORDER BY it.\"id\") AS \"issueTypeName\",

                    jsonb_agg(
                        jsonb_build_object(
                            'id', it.\"id\",
                            'code', it.\"code\",
                            'name', it.\"name\"
                        )
                        ORDER BY it.\"id\"
                    ) AS \"issueTypeDetails\"

                FROM jsonb_array_elements_text(
                    CASE
                        WHEN j.\"issue_type\" IS NULL THEN '[]'::jsonb
                        WHEN jsonb_typeof(j.\"issue_type\") = 'array' THEN j.\"issue_type\"
                        ELSE jsonb_build_array(j.\"issue_type\")
                    END
                ) AS x(issue_type_id)

                LEFT JOIN \"issue_types\" it
                    ON it.\"id\" = NULLIF(x.issue_type_id, '')::BIGINT
            ) issue_data ON TRUE

            -- Mechanic (employee)
            LEFT JOIN \"sales_employees_flat\" mech ON mech.\"employeeId\" = j.\"mechanic_id\"

            -- Driver (employee)
            LEFT JOIN \"sales_employees_flat\" dri ON dri.\"employeeId\" = j.\"driver_id\"

            -- Performed By (dealer)
            LEFT JOIN \"dealers\" perf ON perf.\"id\" = j.\"performed_by\"

            -- Users
            LEFT JOIN \"users\" cr ON cr.\"id\" = j.\"cr_by\"
            LEFT JOIN \"users\" auth ON auth.\"id\" = j.\"auth_by\"
            LEFT JOIN \"users\" app ON app.\"id\" = j.\"app_by\"

            -- Parts Join
            LEFT JOIN \"t_vehicle_maintenance_parts\" p
                ON p.\"maintenance_job_id\" = j.\"id\"
                AND p.\"deleted_at\" IS NULL

            -- Part master (product)
            LEFT JOIN \"products\" pt ON pt.\"id\" = p.\"part_id\"

            -- Part master (subCategory)
            LEFT JOIN \"sub_categories\" sc ON sc.\"id\" = p.\"subCategoryId\"

            -- Part master (childCategory)
            LEFT JOIN \"child_categories\" cc ON cc.\"id\" = p.\"childCategoryId\"

            WHERE j.\"deleted_at\" IS NULL
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_t_maintenance");
    }
};