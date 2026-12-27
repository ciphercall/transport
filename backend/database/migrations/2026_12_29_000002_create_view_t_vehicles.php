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
            CREATE VIEW view_t_vehicles AS
            SELECT
            -- ================= VEHICLE =================
                tv.\"id\",
                tv.\"tVehicleNo\",
                tv.\"companyId\",
                cp.\"nameEn\" AS \"companyName\",

                tv.\"vehicleTypeId\",
                vt.\"name\" AS \"vehicleTypeName\",

                tv.\"gpsDeviceId\",
                tv.\"vehicleModelId\",
                tv.\"vehicleSize\",
                tv.\"vehicleCc\",
                tv.\"purchaseDate\",

                tv.\"regNo\",
                tv.\"numberPlate\",
                tv.\"chassisNumber\",
                tv.\"engineNo\",

                tv.\"color\",
                tv.\"tyreSize\",

                tv.\"ownership\",
                tv.\"simNumber\",
                tv.\"bodyType\",

                tv.\"capacity\",
                tv.\"capacityUnit\",

                tv.\"fuelType\",
                tv.\"fuelTankCapacity\",

                tv.\"odometerUnit\",
                tv.\"currentOdometer\",
                tv.\"totalKm\",
                tv.\"totalExp\",
                tv.\"totalFuel\",

                tv.\"fuelTypeDetails\",
                tv.\"notes\",

                tv.\"crBy\",
                created_user.\"name\" AS \"createdByName\",

                tv.\"appBy\",
                approved_user.\"name\" AS \"approvedByName\",

                tv.\"status\",

                -- ================= DOCUMENTS =================
                doc.\"id\" AS \"documentId\",
                doc.\"vehicleId\" AS \"docVehicleId\",
                doc.\"type\" AS \"docType\",
                doc.\"docNo\" AS \"docNo\",
                doc.\"issueDate\" AS \"docIssueDate\",
                doc.\"expiryDate\" AS \"docExpiryDate\",
                doc.\"reminderDaysBefore\" AS \"docReminderDaysBefore\",
                doc.\"reference\" AS \"docReference\",
                doc.\"filePath\" AS \"docFilePath\",
                doc.\"notes\" AS \"docNotes\",

                doc.\"crBy\" AS \"docCrBy\",
                doc_cr.\"name\" AS \"docCreatedByName\",

                doc.\"appBy\" AS \"docAppBy\",
                doc_app.\"name\" AS \"docApprovedByName\",

                doc.\"status\" AS \"docStatus\",
                doc.\"created_at\" AS \"docCreatedAt\",
                doc.\"updated_at\" AS \"docUpdatedAt\",
                doc.\"deleted_at\" AS \"docDeletedAt\",

                -- ================= AUDIT =================
                tv.\"created_at\",
                tv.\"updated_at\",
                tv.\"deleted_at\"

            FROM \"t_vehicles\" tv

            -- Company
            LEFT JOIN \"companies\" cp ON cp.\"id\" = tv.\"companyId\"

            -- Vehicle Type
            LEFT JOIN \"t_vehicle_categories\" vt ON vt.\"id\" = tv.\"vehicleTypeId\"

            -- Created By
            LEFT JOIN \"users\" created_user ON created_user.\"id\" = tv.\"crBy\"

            -- Approved By
            LEFT JOIN \"users\" approved_user ON approved_user.\"id\" = tv.\"appBy\"

            -- ================= DOCUMENT JOIN =================
            LEFT JOIN \"t_vehicle_documents\" doc
                ON doc.\"vehicleId\" = tv.\"id\"
                AND doc.\"deleted_at\" IS NULL

            -- Document Users
            LEFT JOIN \"users\" doc_cr ON doc_cr.\"id\" = doc.\"crBy\"
            LEFT JOIN \"users\" doc_app ON doc_app.\"id\" = doc.\"appBy\"


            WHERE tv.\"deleted_at\" IS NULL
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_t_vehicles");
    }
};
