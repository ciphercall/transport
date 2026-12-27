<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('DROP VIEW IF EXISTS "view_t_maintenance_vehicle_report"');

        DB::statement("
            CREATE VIEW view_t_maintenance_vehicle_report AS
            SELECT
                -- ================= JOB =================
                j.\"id\" AS \"jobId\",

                j.\"maintenance_request_id\" AS \"maintenanceRequestId\",

                -- ================= REQUEST =================
                mr.\"vehicle_id\" AS \"requestVehicleId\",
                rv.\"tVehicleNo\" AS \"requestVehicleNo\",
                rv.\"regNo\" AS \"requestVehicleRegNo\",
                rv.\"numberPlate\" AS \"requestVehicleNumberPlate\",
                rv.\"chassisNumber\" AS \"requestVehicleChassisNumber\",
                rv.\"engineNo\" AS \"requestVehicleEngineNo\",
                rv.\"status\" AS \"requestVehicleStatus\",

                mr.\"driver_id\" AS \"requestDriverId\",
                drv.\"employeeName\" AS \"requestDriverName\",

                mr.\"workshop_id\" AS \"requestWorkshopId\",
                rw.\"workshop_name\" AS \"requestWorkshopName\",

                mr.\"request_date\" AS \"requestDate\",

                mr.\"issue_type\" AS \"requestIssueTypeId\",
                COALESCE(req_issue_data.\"issueTypeName\", '') AS \"requestIssueTypeName\",
                COALESCE(req_issue_data.\"issueTypeDetails\", '[]'::jsonb) AS \"requestIssueTypeDetails\",

                mr.\"issue_type_raw\" AS \"requestIssueTypeRaw\",

                mr.\"description\" AS \"requestDescription\",
                mr.\"priority\" AS \"requestPriority\",
                mr.\"status\" AS \"requestStatus\",
                mr.\"requested_parts\" AS \"maintenanceRequestParts\",
                mr.\"estimated_cost\" AS \"requestEstimatedCost\",
                mr.\"approval_note\" AS \"requestApprovalNote\",

                mr.\"cr_by\" AS \"requestCreatedById\",
                rcr.\"name\" AS \"requestCreatedByName\",

                mr.\"app_by\" AS \"requestApprovedById\",
                rapp.\"name\" AS \"requestApprovedByName\",

                mr.\"created_at\" AS \"requestCreatedAt\",
                mr.\"updated_at\" AS \"requestUpdatedAt\",
                mr.\"deleted_at\" AS \"requestDeletedAt\",


                -- ================= JOB DETAILS =================
                j.\"workshop_id\",
                w.\"workshop_name\" AS \"workshopName\",

                j.\"vehicle_id\",
                v.\"tVehicleNo\" AS \"vehicleNo\",

                -- ================= VEHICLE FULL INFO =================
                v.\"companyId\" AS \"vehicleCompanyId\",
                v.\"vehicleTypeId\" AS \"vehicleTypeId\",
                v.\"gpsDeviceId\" AS \"vehicleGpsDeviceId\",
                v.\"vehicleModelId\" AS \"vehicleModelId\",

                v.\"vehicleSize\" AS \"vehicleSize\",
                v.\"vehicleCc\" AS \"vehicleCc\",
                v.\"purchaseDate\" AS \"vehiclePurchaseDate\",

                v.\"regNo\" AS \"vehicleRegNo\",
                v.\"numberPlate\" AS \"vehicleNumberPlate\",
                v.\"chassisNumber\" AS \"vehicleChassisNumber\",
                v.\"engineNo\" AS \"vehicleEngineNo\",

                v.\"color\" AS \"vehicleColor\",
                v.\"tyreSize\" AS \"vehicleTyreSize\",
                v.\"ownership\" AS \"vehicleOwnership\",
                v.\"simNumber\" AS \"vehicleSimNumber\",
                v.\"bodyType\" AS \"vehicleBodyType\",

                v.\"capacity\" AS \"vehicleCapacity\",
                v.\"capacityUnit\" AS \"vehicleCapacityUnit\",

                v.\"fuelType\" AS \"vehicleFuelType\",
                v.\"fuelTankCapacity\" AS \"vehicleFuelTankCapacity\",

                v.\"odometerUnit\" AS \"vehicleOdometerUnit\",
                v.\"currentOdometer\" AS \"vehicleCurrentOdometer\",
                v.\"totalKm\" AS \"vehicleTotalKm\",
                v.\"totalExp\" AS \"vehicleTotalExp\",
                v.\"totalFuel\" AS \"vehicleTotalFuel\",

                v.\"fuelTypeDetails\" AS \"vehicleFuelTypeDetails\",
                v.\"notes\" AS \"vehicleNotes\",

                v.\"crBy\" AS \"vehicleCreatedById\",
                vcr.\"name\" AS \"vehicleCreatedByName\",

                v.\"appBy\" AS \"vehicleApprovedById\",
                vapp.\"name\" AS \"vehicleApprovedByName\",

                v.\"status\" AS \"vehicleStatus\",
                v.\"created_at\" AS \"vehicleCreatedAt\",
                v.\"updated_at\" AS \"vehicleUpdatedAt\",
                v.\"deleted_at\" AS \"vehicleDeletedAt\",


                -- ================= JOB OTHER INFO =================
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

                j.\"issue_type\",
                COALESCE(job_issue_data.\"issueTypeName\", '') AS \"issueTypeName\",
                COALESCE(job_issue_data.\"issueTypeDetails\", '[]'::jsonb) AS \"issueTypeDetails\",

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

            -- Request Vehicle
            LEFT JOIN \"t_vehicles\" rv
                ON rv.\"id\" = mr.\"vehicle_id\"

            -- Request Driver
            LEFT JOIN \"sales_employees_flat\" drv
                ON drv.\"employeeId\" = mr.\"driver_id\"

            -- Request Workshop
            LEFT JOIN \"t_workshops\" rw
                ON rw.\"id\" = mr.\"workshop_id\"

            -- Request Issue Types from JSONB array
            LEFT JOIN LATERAL (
                SELECT
                    string_agg(rit.\"name\", ', ' ORDER BY rit.\"id\")
                        FILTER (WHERE rit.\"id\" IS NOT NULL) AS \"issueTypeName\",

                    jsonb_agg(
                        jsonb_build_object(
                            'id', rit.\"id\",
                            'code', rit.\"code\",
                            'name', rit.\"name\"
                        )
                        ORDER BY rit.\"id\"
                    ) FILTER (WHERE rit.\"id\" IS NOT NULL) AS \"issueTypeDetails\"

                FROM jsonb_array_elements_text(
                    CASE
                        WHEN mr.\"issue_type\" IS NULL THEN '[]'::jsonb
                        WHEN jsonb_typeof(mr.\"issue_type\") = 'array' THEN mr.\"issue_type\"
                        ELSE jsonb_build_array(mr.\"issue_type\")
                    END
                ) AS x(issue_type_id)

                LEFT JOIN \"issue_types\" rit
                    ON rit.\"id\" = CASE
                        WHEN x.issue_type_id ~ '^[0-9]+$'
                        THEN x.issue_type_id::BIGINT
                        ELSE NULL
                    END
            ) req_issue_data ON TRUE

            -- Request Users
            LEFT JOIN \"users\" rcr
                ON rcr.\"id\" = mr.\"cr_by\"

            LEFT JOIN \"users\" rapp
                ON rapp.\"id\" = mr.\"app_by\"

            -- Workshop
            LEFT JOIN \"t_workshops\" w
                ON w.\"id\" = j.\"workshop_id\"

            -- Vehicle
            LEFT JOIN \"t_vehicles\" v
                ON v.\"id\" = j.\"vehicle_id\"

            -- Vehicle Users
            LEFT JOIN \"users\" vcr
                ON vcr.\"id\" = v.\"crBy\"

            LEFT JOIN \"users\" vapp
                ON vapp.\"id\" = v.\"appBy\"

            -- Sector
            LEFT JOIN \"sectors\" s
                ON s.\"id\" = j.\"sector_id\"

            -- Job Issue Types from JSONB array
            LEFT JOIN LATERAL (
                SELECT
                    string_agg(jit.\"name\", ', ' ORDER BY jit.\"id\")
                        FILTER (WHERE jit.\"id\" IS NOT NULL) AS \"issueTypeName\",

                    jsonb_agg(
                        jsonb_build_object(
                            'id', jit.\"id\",
                            'code', jit.\"code\",
                            'name', jit.\"name\"
                        )
                        ORDER BY jit.\"id\"
                    ) FILTER (WHERE jit.\"id\" IS NOT NULL) AS \"issueTypeDetails\"

                FROM jsonb_array_elements_text(
                    CASE
                        WHEN j.\"issue_type\" IS NULL THEN '[]'::jsonb
                        WHEN jsonb_typeof(j.\"issue_type\") = 'array' THEN j.\"issue_type\"
                        ELSE jsonb_build_array(j.\"issue_type\")
                    END
                ) AS x(issue_type_id)

                LEFT JOIN \"issue_types\" jit
                    ON jit.\"id\" = CASE
                        WHEN x.issue_type_id ~ '^[0-9]+$'
                        THEN x.issue_type_id::BIGINT
                        ELSE NULL
                    END
            ) job_issue_data ON TRUE

            -- Mechanic employee
            LEFT JOIN \"sales_employees_flat\" mech
                ON mech.\"employeeId\" = j.\"mechanic_id\"

            -- Driver employee
            LEFT JOIN \"sales_employees_flat\" dri
                ON dri.\"employeeId\" = j.\"driver_id\"

            -- Performed By dealer
            LEFT JOIN \"dealers\" perf
                ON perf.\"id\" = j.\"performed_by\"

            -- Users
            LEFT JOIN \"users\" cr
                ON cr.\"id\" = j.\"cr_by\"

            LEFT JOIN \"users\" auth
                ON auth.\"id\" = j.\"auth_by\"

            LEFT JOIN \"users\" app
                ON app.\"id\" = j.\"app_by\"

            -- Parts Join
            LEFT JOIN \"t_vehicle_maintenance_parts\" p
                ON p.\"maintenance_job_id\" = j.\"id\"
                AND p.\"deleted_at\" IS NULL

            -- Part master product
            LEFT JOIN \"products\" pt
                ON pt.\"id\" = p.\"part_id\"

            -- Part master subCategory
            LEFT JOIN \"sub_categories\" sc
                ON sc.\"id\" = p.\"subCategoryId\"

            -- Part master childCategory
            LEFT JOIN \"child_categories\" cc
                ON cc.\"id\" = p.\"childCategoryId\"

            WHERE j.\"deleted_at\" IS NULL
        ");
    }

    public function down(): void
    {
        DB::statement('DROP VIEW IF EXISTS "view_t_maintenance_vehicle_report"');
    }
};
