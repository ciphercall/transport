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
        CREATE VIEW view_trips AS
            SELECT
                t.\"id\",
                t.\"companyId\",
                cp.\"nameEn\" AS companyName,
                -- Booking
                t.\"tripType\",
                t.\"voucherNumber\",
                t.\"challanNumber\",
                t.\"tripTitle\",
                t.\"orderNo\",
                t.\"gatePassNo\",

                -- Time
                t.\"startDateTime\",
                t.\"unloadDateTime\",

                -- JSON Fields
                t.\"loadPointIds\",
                t.\"unloadPointIds\",

                -- Vehicle
                t.\"vehicleArrangement\",
                t.\"vehicleId\",
                tv.\"tVehicleNo\" AS \"tVehicleNo\",
                t.\"outsideVehicleType\",
                t.\"outsideVehicleSize\",
                t.\"vehicleNumber\",
                t.\"outsideDriverInfo\",
                t.\"outsideHelperInfo\",
                t.\"tripSuspensAmount\",

                -- TRIP FUEL CALC FIELDS
                t.\"tank_capacity\",
                t.\"opening_fuel_qty\",
                t.\"opening_fuel_is_full\",
                t.\"closing_fill_qty\",
                t.\"closing_remaining_qty\",
                t.\"trip_fuel_consumed_qty\",
                t.\"trip_fuel_avg_rate\",
                t.\"trip_fuel_total_cost\",
                t.\"trip_km\",
                t.\"avg_mileage\",
                t.\"fuel_calc_method\",

                -- Crew
                t.\"driverId\",
                d.\"employeeName\" AS \"driverName\",
                t.\"helperId\",
                h.\"employeeName\" AS \"helperName\",

                -- Cargo
                t.\"goods\",
                t.\"qty\",
                t.\"unitId\",
                u.\"name\" AS \"unitName\",
                t.\"productIds\",

                -- Customer
                t.\"customerId\",
                t.\"customerName\",
                t.\"referencePhone\",

                -- Supplier
                t.\"supplierId\",
                s.\"tradeName\" AS \"supplierName\",

                -- Notes
                t.\"note\",

                -- Bills
                t.\"totalSupplierBill\",
                t.\"totalCustomerBill\",

                -- Status
                t.\"crBy\",
                created_user.\"name\" AS createdByName,
                t.\"appBy\",
                approved_user.\"name\" AS appByName,
                t.\"status\",

                -- Odometer
                t.\"odometerStart\",
                t.\"odometerEnd\",

                -- ================= FUEL DETAILS =================
                tf.\"id\" AS \"fuelRowId\",
                tf.\"trip_id\" AS \"fuelTripId\",
                tf.\"vehicle_id\" AS \"fuelVehicleId\",
                tf.\"driver_id\" AS \"fuelDriverId\",
                tf.\"fuel_id\" AS \"fuelId\",

                tf.\"fuel_qty\" AS \"fuelQty\",
                tf.\"unit_price\" AS \"fuelUnitPrice\",
                tf.\"total_amount\" AS \"fuelTotalAmount\",

                --  FUEL SETTLEMENT
                tf.\"settlement_id\" AS \"fuelSettlementId\",
                tf.\"settled_at\" AS \"fuelSettledAt\",

                tf.\"note\" AS \"fuelNote\",

                tf.\"crBy\" AS \"fuelCrBy\",
                fuel_cr.\"name\" AS \"fuelCreatedByName\",

                tf.\"appBy\" AS \"fuelAppBy\",
                fuel_app.\"name\" AS \"fuelApprovedByName\",

                tf.\"status\" AS \"fuelStatus\",
                tf.\"created_at\" AS \"fuelCreatedAt\",
                tf.\"updated_at\" AS \"fuelUpdatedAt\",
                tf.\"deleted_at\" AS \"fuelDeletedAt\",

                -- Audit
                t.\"createdBy\",
                t.\"updatedBy\",
                t.\"created_at\",
                t.\"updated_at\",
                t.\"deleted_at\"

            FROM \"t_trips\" t

            -- Company
            LEFT JOIN \"companies\" cp ON cp.\"id\" = t.\"companyId\"

            -- Vehicle
            LEFT JOIN \"t_vehicles\" tv ON tv.\"id\" = t.\"vehicleId\"

            -- Driver
            LEFT JOIN \"sales_employees_flat\" d ON d.\"employeeId\" = t.\"driverId\"

            -- Helper
            LEFT JOIN \"sales_employees_flat\" h ON h.\"employeeId\" = t.\"helperId\"

            -- Unit
            LEFT JOIN \"units\" u ON u.\"id\" = t.\"unitId\"

            -- Supplier
            LEFT JOIN \"dealers\" s ON s.\"id\" = t.\"supplierId\"

            -- CrBy
            LEFT JOIN \"users\" created_user ON created_user.\"id\" = t.\"crBy\"

            -- AppBy
            LEFT JOIN \"users\" approved_user ON approved_user.\"id\" = t.\"appBy\"

            -- Fuel Details JOIN
            LEFT JOIN \"trip_fuel_details\" tf
                ON tf.\"trip_id\" = t.\"id\"
                AND tf.\"deleted_at\" IS NULL

            -- Fuel Users
            LEFT JOIN \"users\" fuel_cr ON fuel_cr.\"id\" = tf.\"crBy\"
            LEFT JOIN \"users\" fuel_app ON fuel_app.\"id\" = tf.\"appBy\"


            WHERE t.\"deleted_at\" IS NULL
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_trips");
    }
};
