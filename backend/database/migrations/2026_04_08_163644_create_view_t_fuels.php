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
            CREATE VIEW view_t_fuels AS
            SELECT
                -- ================= BASIC =================
                fi.\"id\" AS \"fuelId\",

                fi.\"company_id\" AS \"companyId\",
                c.\"nameEn\" AS \"companyName\",

                fi.\"station_id\" AS \"stationId\",
                s.\"name\" AS \"stationName\",

                fi.\"fuel_name\" AS \"fuelIdRef\",
                p.\"fuel_name\" AS \"fuelName\",

                fi.\"product_id\" AS \"productId\",
                pr.\"productName\" AS \"productName\",

                fi.\"trip_id\" AS \"tripId\",
                t.\"tripTitle\" AS \"tripTitle\",

                -- ================= VEHICLE & DRIVER =================
                fi.\"vehicle_id\" AS \"vehicleId\",
                v.\"tVehicleNo\" AS \"tVehicleNo\",

                fi.\"driver_id\" AS \"driverId\",
                d.\"employeeName\" AS \"driverName\",

                -- ================= ISSUE INFO =================
                fi.\"issue_date\" AS \"issueDate\",
                fi.\"issue_voucher\" AS \"issueVoucher\",

                fi.\"quantity\" AS \"quantity\",
                fi.\"unit_price\" AS \"unitPrice\",
                fi.\"total_cost\" AS \"totalCost\",

                fi.\"odometer\" AS \"odometer\",
                fi.\"issue_type\" AS \"issueType\",

                -- ================= STATUS =================
                fi.\"remarks\" AS \"remarks\",
                fi.\"status\" AS \"status\",

                fi.\"cr_by\" AS \"createdById\",
                cr.\"name\" AS \"createdByName\",

                fi.\"app_by\" AS \"approvedById\",
                app.\"name\" AS \"approvedByName\",

                fi.\"ledger_id\" AS \"ledgerId\",
                al.\"name\" AS \"ledgerName\",

                fi.\"created_at\" AS \"createdAt\",
                fi.\"updated_at\" AS \"updatedAt\"

            FROM \"t_fuel_issues\" fi

            -- Company
            LEFT JOIN \"companies\" c
                ON c.\"id\" = fi.\"company_id\"

            -- Station (sector)
            LEFT JOIN \"sectors\" s
                ON s.\"id\" = fi.\"station_id\"

            -- T Fuel
            LEFT JOIN \"t_fuels\" p
                ON p.\"id\" = fi.\"fuel_name\"

            -- Product Join
            LEFT JOIN \"products\" pr
                ON pr.\"id\" = fi.\"product_id\"

            -- T Trip
            LEFT JOIN \"t_trips\" t
                ON t.\"id\" = fi.\"trip_id\"

            -- Vehicle
            LEFT JOIN \"t_vehicles\" v
                ON v.\"id\" = fi.\"vehicle_id\"

            -- Driver (employee)
            LEFT JOIN \"sales_employees_flat\" d
                ON d.\"employeeId\" = fi.\"driver_id\"::bigint

            -- Ledger
            LEFT JOIN \"account_ledger_name\" al
                ON al.\"id\" = fi.\"ledger_id\"

            -- Users
            LEFT JOIN \"users\" cr
                ON cr.\"id\" = fi.\"cr_by\"

            LEFT JOIN \"users\" app
                ON app.\"id\" = fi.\"app_by\"
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_t_fuels");
    }
};