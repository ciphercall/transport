<?php

namespace App\Services\MaintenanceReport;

use Illuminate\Support\Facades\DB;

class VehicleWiseMaintenanceReportService
{
    public function report(array $filters): array
    {
        $rows = $this->vehicleSummaryQuery($filters)
            ->orderByDesc('total_grand_amount')
            ->orderByDesc('last_job_date')
            ->get();

        $data = $rows->map(function ($row) {
            $arr = (array) $row;

            if (isset($arr['jobs'])) {
                $arr['jobs'] = is_string($arr['jobs'])
                    ? (json_decode($arr['jobs'], true) ?: [])
                    : $arr['jobs'];
            }

            if (isset($arr['vehicle_fuel_type'])) {
                $arr['vehicle_fuel_type'] = is_string($arr['vehicle_fuel_type'])
                    ? (json_decode($arr['vehicle_fuel_type'], true) ?: [])
                    : $arr['vehicle_fuel_type'];
            }

            return $arr;
        })->values();

        return [
            'success' => true,
            'message' => 'Vehicle wise maintenance report loaded successfully.',
            'summary' => $this->summary($filters),
            'charts' => [
                'statusWise'        => $this->statusWise($filters),
                'vehicleStatusWise' => $this->vehicleStatusWise($filters),
                'ownershipWise'     => $this->ownershipWise($filters),
                'workshopWise'      => $this->workshopWise($filters),
                'issueTypeWise'     => $this->issueTypeWise($filters),
            ],
            'data' => $data,
            'count' => $data->count(),
            'filters' => $filters,
        ];
    }

    private function vehicleSummaryQuery(array $filters)
    {
        $jobQuery = $this->jobSummaryQuery($filters, true);

        return DB::query()
            ->fromSub($jobQuery, 'x')
            ->selectRaw(<<<SQL
                x.vehicle_id,
                MAX(x.vehicle_no) AS vehicle_no,

                MAX(x.vehicle_company_id) AS vehicle_company_id,
                MAX(x.vehicle_type_id) AS vehicle_type_id,
                MAX(x.vehicle_model_id) AS vehicle_model_id,
                MAX(x.vehicle_gps_device_id) AS vehicle_gps_device_id,

                MAX(x.vehicle_size) AS vehicle_size,
                MAX(x.vehicle_cc) AS vehicle_cc,
                MAX(x.vehicle_purchase_date) AS vehicle_purchase_date,

                MAX(x.vehicle_reg_no) AS vehicle_reg_no,
                MAX(x.vehicle_number_plate) AS vehicle_number_plate,
                MAX(x.vehicle_chassis_number) AS vehicle_chassis_number,
                MAX(x.vehicle_engine_no) AS vehicle_engine_no,

                MAX(x.vehicle_color) AS vehicle_color,
                MAX(x.vehicle_tyre_size) AS vehicle_tyre_size,
                MAX(x.vehicle_ownership) AS vehicle_ownership,
                MAX(x.vehicle_sim_number) AS vehicle_sim_number,
                MAX(x.vehicle_body_type) AS vehicle_body_type,

                MAX(x.vehicle_capacity) AS vehicle_capacity,
                MAX(x.vehicle_capacity_unit) AS vehicle_capacity_unit,

                COALESCE(
                    MAX((x.vehicle_fuel_type)::text)::jsonb,
                    '[]'::jsonb
                ) AS vehicle_fuel_type,

                MAX(x.vehicle_fuel_tank_capacity) AS vehicle_fuel_tank_capacity,
                MAX(x.vehicle_odometer_unit) AS vehicle_odometer_unit,
                MAX(x.vehicle_current_odometer) AS vehicle_current_odometer,
                MAX(x.vehicle_fuel_type_details) AS vehicle_fuel_type_details,
                MAX(x.vehicle_notes) AS vehicle_notes,
                MAX(x.vehicle_status) AS vehicle_status,

                MIN(x.job_date) AS first_job_date,
                MAX(x.job_date) AS last_job_date,

                COUNT(*) AS total_jobs,
                COUNT(DISTINCT x.workshop_id) AS total_workshops,
                COUNT(DISTINCT x.issue_type_id) AS total_issue_types,
                COUNT(DISTINCT x.mechanic_id) AS total_mechanics,

                COUNT(*) FILTER (WHERE LOWER(COALESCE(x.status, '')) = 'open') AS open_jobs,
                COUNT(*) FILTER (WHERE LOWER(COALESCE(x.status, '')) = 'pending') AS pending_jobs,
                COUNT(*) FILTER (WHERE LOWER(COALESCE(x.status, '')) = 'completed') AS completed_jobs,
                COUNT(*) FILTER (WHERE LOWER(COALESCE(x.status, '')) = 'billed') AS billed_jobs,
                COUNT(*) FILTER (WHERE LOWER(COALESCE(x.status, '')) = 'cancelled') AS cancelled_jobs,

                COALESCE(SUM(x.labor_cost), 0) AS total_labor_cost,
                COALESCE(SUM(x.parts_cost), 0) AS total_parts_cost,
                COALESCE(SUM(x.other_cost), 0) AS total_other_cost,
                COALESCE(SUM(x.discount), 0) AS total_discount,
                COALESCE(SUM(x.tax), 0) AS total_tax,
                COALESCE(SUM(x.grand_total), 0) AS total_grand_amount,

                COALESCE(AVG(x.grand_total), 0) AS average_job_cost,
                COALESCE(MAX(x.grand_total), 0) AS highest_job_cost,

                COALESCE(SUM(x.parts_count), 0) AS total_parts_count,
                COALESCE(SUM(x.total_part_quantity), 0) AS total_part_quantity,
                COALESCE(SUM(x.total_parts_price), 0) AS total_parts_price,

                COALESCE(
                    jsonb_agg(
                        jsonb_build_object(
                            'jobId', x.job_id,
                            'maintenanceRequestId', x.maintenance_request_id,

                            'jobNo', x.job_no,
                            'jobTitle', x.job_title,
                            'jobDescription', x.job_description,
                            'jobDate', x.job_date,
                            'jobType', x.job_type,
                            'status', x.status,

                            'sectorId', x.sector_id,
                            'sectorName', x.sector_name,

                            'workshopId', x.workshop_id,
                            'workshopName', x.workshop_name,

                            'issueTypeId', x.issue_type_id,
                            'issueTypeName', x.issue_type_name,

                            'mechanicId', x.mechanic_id,
                            'mechanicName', x.mechanic_name,

                            'performedBy', x.performed_by,
                            'performedByName', x.performed_by_name,

                            'requestDate', x.request_date,
                            'requestDriverId', x.request_driver_id,
                            'requestDriverName', x.request_driver_name,
                            'requestStatus', x.request_status,
                            'requestPriority', x.request_priority,
                            'requestDescription', x.request_description,
                            'requestEstimatedCost', x.request_estimated_cost,
                            'maintenanceRequestParts', x.maintenance_request_parts,

                            'laborCost', x.labor_cost,
                            'partsCost', x.parts_cost,
                            'otherCost', x.other_cost,
                            'discount', x.discount,
                            'tax', x.tax,
                            'grandTotal', x.grand_total,

                            'partsCount', x.parts_count,
                            'totalPartQuantity', x.total_part_quantity,
                            'totalPartsPrice', x.total_parts_price,
                            'parts', x.parts,

                            'createdByName', x.created_by_name,
                            'approvedByName', x.approved_by_name,
                            'jobCreatedAt', x.job_created_at,
                            'jobUpdatedAt', x.job_updated_at
                        )
                        ORDER BY x.job_date DESC, x.job_id DESC
                    ),
                    '[]'::jsonb
                ) AS jobs
            SQL)
            ->whereNotNull('x.vehicle_id')
            ->groupBy('x.vehicle_id');
    }

    private function jobSummaryQuery(array $filters, bool $withParts = false)
    {
        $q = DB::table('view_t_maintenance_vehicle_report as vmr');

        $this->applyFilters($q, $filters);

        $selectParts = $withParts
            ? <<<'SQL'
                COALESCE(
                    jsonb_agg(
                        DISTINCT jsonb_build_object(
                            'partRowId', vmr."partRowId",
                            'maintenanceJobId', vmr.part_mJobId,
                            'partId', vmr."part_id",
                            'partNameRef', vmr."partNameRef",
                            'partName', vmr."part_name",
                            'partType', vmr."part_type",
                            'unit', vmr."unit",
                            'quantity', vmr."quantity",
                            'batchNo', vmr."batch_no",
                            'unitPrice', vmr."unit_price",
                            'totalPrice', vmr."total_price",
                            'source', vmr."source",
                            'isWarranty', vmr."is_warranty",
                            'remarks', vmr."remarks",
                            'subCategoryId', vmr."subCategoryId",
                            'subCategoryName', vmr."subCategoryName",
                            'childCategoryId', vmr."childCategoryId",
                            'childCategoryName', vmr."childCategoryName",
                            'partCreatedAt', vmr."partCreatedAt",
                            'partUpdatedAt', vmr."partUpdatedAt"
                        )
                    ) FILTER (WHERE vmr."partRowId" IS NOT NULL),
                    '[]'::jsonb
                ) AS parts
            SQL
            : "'[]'::jsonb AS parts";

        return $q->selectRaw(<<<SQL
                vmr."jobId" AS job_id,
                MAX(vmr."maintenanceRequestId") AS maintenance_request_id,

                MAX(vmr."job_no") AS job_no,
                MAX(vmr."job_title") AS job_title,
                MAX(vmr."job_description") AS job_description,
                MAX(vmr."job_date") AS job_date,
                MAX(vmr."job_type") AS job_type,
                MAX(vmr."status") AS status,

                MAX(vmr."vehicle_id") AS vehicle_id,
                MAX(vmr."vehicleNo") AS vehicle_no,

                MAX(vmr."vehicleCompanyId") AS vehicle_company_id,
                MAX(vmr."vehicleTypeId") AS vehicle_type_id,
                MAX(vmr."vehicleGpsDeviceId") AS vehicle_gps_device_id,
                MAX(vmr."vehicleModelId") AS vehicle_model_id,

                MAX(vmr."vehicleSize") AS vehicle_size,
                MAX(vmr."vehicleCc") AS vehicle_cc,
                MAX(vmr."vehiclePurchaseDate") AS vehicle_purchase_date,

                MAX(vmr."vehicleRegNo") AS vehicle_reg_no,
                MAX(vmr."vehicleNumberPlate") AS vehicle_number_plate,
                MAX(vmr."vehicleChassisNumber") AS vehicle_chassis_number,
                MAX(vmr."vehicleEngineNo") AS vehicle_engine_no,

                MAX(vmr."vehicleColor") AS vehicle_color,
                MAX(vmr."vehicleTyreSize") AS vehicle_tyre_size,
                MAX(vmr."vehicleOwnership") AS vehicle_ownership,
                MAX(vmr."vehicleSimNumber") AS vehicle_sim_number,
                MAX(vmr."vehicleBodyType") AS vehicle_body_type,

                MAX(vmr."vehicleCapacity") AS vehicle_capacity,
                MAX(vmr."vehicleCapacityUnit") AS vehicle_capacity_unit,

                COALESCE(
                    MAX((vmr."vehicleFuelType")::text)::jsonb,
                    '[]'::jsonb
                ) AS vehicle_fuel_type,

                MAX(vmr."vehicleFuelTankCapacity") AS vehicle_fuel_tank_capacity,
                MAX(vmr."vehicleOdometerUnit") AS vehicle_odometer_unit,
                MAX(vmr."vehicleCurrentOdometer") AS vehicle_current_odometer,
                MAX(vmr."vehicleFuelTypeDetails") AS vehicle_fuel_type_details,
                MAX(vmr."vehicleNotes") AS vehicle_notes,
                MAX(vmr."vehicleStatus") AS vehicle_status,

                MAX(vmr."sector_id") AS sector_id,
                MAX(vmr."sectorName") AS sector_name,

                MAX(vmr."workshop_id") AS workshop_id,
                MAX(vmr."workshopName") AS workshop_name,

                MAX(NULLIF(vmr."issue_type"::jsonb ->> 0, '')::bigint) AS issue_type_id,
                MAX(vmr."issueTypeName"::text) AS issue_type_name,

                MAX(vmr."mechanic_id") AS mechanic_id,
                MAX(vmr."mechanicName") AS mechanic_name,

                MAX(vmr."performed_by") AS performed_by,
                MAX(vmr."performedByName") AS performed_by_name,

                MAX(vmr."requestVehicleId") AS request_vehicle_id,
                MAX(vmr."requestVehicleNo") AS request_vehicle_no,

                MAX(vmr."requestDriverId") AS request_driver_id,
                MAX(vmr."requestDriverName") AS request_driver_name,

                MAX(vmr."requestWorkshopId") AS request_workshop_id,
                MAX(vmr."requestWorkshopName") AS request_workshop_name,

                MAX(vmr."requestDate") AS request_date,
                MAX(NULLIF(vmr."requestIssueTypeId"::jsonb ->> 0, '')::bigint) AS request_issue_type_id,
                MAX(vmr."requestIssueTypeName"::text) AS request_issue_type_name,
                MAX(vmr."requestIssueTypeRaw") AS request_issue_type_raw,

                MAX(vmr."requestDescription") AS request_description,
                MAX(vmr."requestPriority") AS request_priority,
                MAX(vmr."requestStatus") AS request_status,

                COALESCE(
                    MAX((vmr."maintenanceRequestParts")::text)::jsonb,
                    '[]'::jsonb
                ) AS maintenance_request_parts,

                MAX(vmr."requestEstimatedCost") AS request_estimated_cost,
                MAX(vmr."requestApprovalNote") AS request_approval_note,

                COALESCE(MAX(vmr."labor_cost"), 0) AS labor_cost,
                COALESCE(MAX(vmr."parts_cost"), 0) AS parts_cost,
                COALESCE(MAX(vmr."other_cost"), 0) AS other_cost,
                COALESCE(MAX(vmr."discount"), 0) AS discount,
                COALESCE(MAX(vmr."tax"), 0) AS tax,
                COALESCE(MAX(vmr."grand_total"), 0) AS grand_total,

                COUNT(DISTINCT vmr."partRowId") FILTER (WHERE vmr."partRowId" IS NOT NULL) AS parts_count,
                COALESCE(SUM(CASE WHEN vmr."partRowId" IS NOT NULL THEN vmr."quantity" ELSE 0 END), 0) AS total_part_quantity,
                COALESCE(SUM(CASE WHEN vmr."partRowId" IS NOT NULL THEN vmr."total_price" ELSE 0 END), 0) AS total_parts_price,

                MAX(vmr."createdByName") AS created_by_name,
                MAX(vmr."authorizedByName") AS authorized_by_name,
                MAX(vmr."approvedByName") AS approved_by_name,

                MAX(vmr."jobCreatedAt") AS job_created_at,
                MAX(vmr."jobUpdatedAt") AS job_updated_at,

                {$selectParts}
            SQL)
            ->groupByRaw('vmr."jobId"');
    }

    private function summary(array $filters): array
    {
        $base = DB::query()->fromSub(
            $this->jobSummaryQuery($filters, false),
            'x'
        );

        $row = $base->selectRaw(<<<SQL
            COUNT(DISTINCT vehicle_id) AS total_vehicles,
            COUNT(*) AS total_jobs,

            COUNT(DISTINCT workshop_id) AS total_workshops,
            COUNT(DISTINCT issue_type_id) AS total_issue_types,
            COUNT(DISTINCT mechanic_id) AS total_mechanics,

            COALESCE(SUM(labor_cost), 0) AS total_labor_cost,
            COALESCE(SUM(parts_cost), 0) AS total_parts_cost,
            COALESCE(SUM(other_cost), 0) AS total_other_cost,
            COALESCE(SUM(discount), 0) AS total_discount,
            COALESCE(SUM(tax), 0) AS total_tax,
            COALESCE(SUM(grand_total), 0) AS total_grand_amount,

            COALESCE(SUM(parts_count), 0) AS total_parts_count,
            COALESCE(SUM(total_part_quantity), 0) AS total_part_quantity,
            COALESCE(SUM(total_parts_price), 0) AS total_parts_price,

            COALESCE(AVG(grand_total), 0) AS average_job_cost,

            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'open') AS open_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'pending') AS pending_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'completed') AS completed_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'billed') AS billed_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'cancelled') AS cancelled_jobs,

            COUNT(DISTINCT vehicle_id) FILTER (WHERE LOWER(COALESCE(vehicle_status, '')) = 'active') AS active_vehicles,
            COUNT(DISTINCT vehicle_id) FILTER (WHERE LOWER(COALESCE(vehicle_status, '')) = 'maintenance') AS maintenance_vehicles,
            COUNT(DISTINCT vehicle_id) FILTER (WHERE LOWER(COALESCE(vehicle_status, '')) = 'inactive') AS inactive_vehicles,
            COUNT(DISTINCT vehicle_id) FILTER (WHERE LOWER(COALESCE(vehicle_status, '')) = 'retired') AS retired_vehicles
        SQL)->first();

        return (array) $row;
    }

    private function statusWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                COALESCE(status, 'unknown') AS status,
                COUNT(*) AS total_jobs,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('status')
            ->orderByDesc('total_jobs')
            ->get();
    }

    private function vehicleStatusWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                COALESCE(vehicle_status, 'unknown') AS vehicle_status,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('vehicle_status')
            ->orderByDesc('total_vehicles')
            ->get();
    }

    private function ownershipWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                COALESCE(vehicle_ownership, 'unknown') AS ownership,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('vehicle_ownership')
            ->orderByDesc('total_amount')
            ->get();
    }

    private function workshopWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                workshop_id,
                workshop_name,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('workshop_id', 'workshop_name')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();
    }

    private function issueTypeWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                issue_type_id,
                issue_type_name,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('issue_type_id', 'issue_type_name')
            ->orderByDesc('total_jobs')
            ->limit(10)
            ->get();
    }

    private function applyFilters($q, array $filters): void
    {
        $dateType = strtolower((string)($filters['dateType'] ?? 'job'));

        $startDate = $filters['startDate'] ?? now()->subDays(30)->format('Y-m-d');
        $endDate   = $filters['endDate'] ?? now()->format('Y-m-d');

        $dateColumn = match ($dateType) {
            'request'  => 'vmr."requestDate"',
            'created'  => 'vmr."jobCreatedAt"',
            'purchase' => 'vmr."vehiclePurchaseDate"',
            default    => 'vmr."job_date"',
        };

        if ($startDate && $endDate) {
            $q->whereRaw("DATE({$dateColumn}) BETWEEN ? AND ?", [$startDate, $endDate]);
        }

        $this->whereIds($q, 'vmr."jobId"', $filters['jobId'] ?? null, $filters['jobIds'] ?? null);
        $this->whereIds($q, 'vmr."maintenanceRequestId"', $filters['maintenanceRequestId'] ?? null, $filters['maintenanceRequestIds'] ?? null);

        $this->whereIds($q, 'vmr."vehicle_id"', $filters['vehicleId'] ?? null, $filters['vehicleIds'] ?? null);
        $this->whereIds($q, 'vmr."vehicleCompanyId"', $filters['companyId'] ?? null, $filters['companyIds'] ?? null);
        $this->whereIds($q, 'vmr."vehicleTypeId"', $filters['vehicleTypeId'] ?? null, $filters['vehicleTypeIds'] ?? null);
        $this->whereIds($q, 'vmr."vehicleModelId"', $filters['vehicleModelId'] ?? null, $filters['vehicleModelIds'] ?? null);

        $this->whereIds($q, 'vmr."workshop_id"', $filters['workshopId'] ?? null, $filters['workshopIds'] ?? null);
        $this->whereIds($q, 'vmr."sector_id"', $filters['sectorId'] ?? null, $filters['sectorIds'] ?? null);
        $this->whereJsonbIds($q, 'vmr."issue_type"', $filters['issueTypeId'] ?? null, $filters['issueTypeIds'] ?? null);
        $this->whereIds($q, 'vmr."mechanic_id"', $filters['mechanicId'] ?? null, $filters['mechanicIds'] ?? null);
        $this->whereIds($q, 'vmr."performed_by"', $filters['performedBy'] ?? null, $filters['performedByIds'] ?? null);
        $this->whereIds($q, 'vmr."requestDriverId"', $filters['driverId'] ?? null, $filters['driverIds'] ?? null);

        $this->whereIds($q, 'vmr."part_id"', $filters['partId'] ?? null, $filters['partIds'] ?? null);
        $this->whereIds($q, 'vmr."subCategoryId"', $filters['subCategoryId'] ?? null, $filters['subCategoryIds'] ?? null);
        $this->whereIds($q, 'vmr."childCategoryId"', $filters['childCategoryId'] ?? null, $filters['childCategoryIds'] ?? null);

        if (!empty($filters['status']) && strtolower($filters['status']) !== 'all') {
            $q->whereRaw('LOWER(vmr."status") = ?', [strtolower($filters['status'])]);
        }

        if (!empty($filters['requestStatus']) && strtolower($filters['requestStatus']) !== 'all') {
            $q->whereRaw('LOWER(vmr."requestStatus") = ?', [strtolower($filters['requestStatus'])]);
        }

        if (!empty($filters['vehicleStatus']) && strtolower($filters['vehicleStatus']) !== 'all') {
            $q->whereRaw('LOWER(vmr."vehicleStatus") = ?', [strtolower($filters['vehicleStatus'])]);
        }

        if (!empty($filters['ownership']) && strtolower($filters['ownership']) !== 'all') {
            $q->whereRaw('LOWER(vmr."vehicleOwnership") = ?', [strtolower($filters['ownership'])]);
        }

        if (!empty($filters['priority']) && strtolower($filters['priority']) !== 'all') {
            $q->whereRaw('LOWER(vmr."requestPriority") = ?', [strtolower($filters['priority'])]);
        }

        if (!empty($filters['jobType']) && strtolower($filters['jobType']) !== 'all') {
            $q->whereRaw('LOWER(vmr."job_type") = ?', [strtolower($filters['jobType'])]);
        }

        if (!empty($filters['source']) && strtolower($filters['source']) !== 'all') {
            $q->whereRaw('LOWER(vmr."source") = ?', [strtolower($filters['source'])]);
        }

        if (isset($filters['isWarranty']) && $filters['isWarranty'] !== '') {
            $isWarranty = filter_var($filters['isWarranty'], FILTER_VALIDATE_BOOLEAN);
            $q->whereRaw('vmr."is_warranty" = ?', [$isWarranty]);
        }

        if (isset($filters['minCost']) && $filters['minCost'] !== '') {
            $q->whereRaw('COALESCE(vmr."grand_total", 0) >= ?', [(float) $filters['minCost']]);
        }

        if (isset($filters['maxCost']) && $filters['maxCost'] !== '') {
            $q->whereRaw('COALESCE(vmr."grand_total", 0) <= ?', [(float) $filters['maxCost']]);
        }

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $search) . '%';

            $q->where(function ($qq) use ($like) {
                $qq->whereRaw('vmr."vehicleNo" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."vehicleRegNo" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."vehicleNumberPlate" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."vehicleChassisNumber" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."vehicleEngineNo" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."job_no" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."job_title" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."job_description" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."workshopName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."sectorName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."issueTypeName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."mechanicName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."performedByName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."requestDriverName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."requestDescription" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."part_name" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."partNameRef" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."subCategoryName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."childCategoryName" ILIKE ?', [$like]);
            });
        }
    }

    private function whereIds($q, string $column, $single = null, $multiple = null): void
    {
        $ids = [];

        if (!empty($single)) {
            $ids[] = $single;
        }

        if (!empty($multiple)) {
            if (is_array($multiple)) {
                $ids = array_merge($ids, $multiple);
            } else {
                $ids = array_merge($ids, explode(',', (string) $multiple));
            }
        }

        $ids = collect($ids)
            ->map(fn ($id) => trim((string) $id))
            ->filter(fn ($id) => $id !== '' && is_numeric($id))
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values()
            ->all();

        if (!empty($ids)) {
            $q->whereIn(DB::raw($column), $ids);
        }
    }

    private function whereJsonbIds($q, string $column, $single = null, $multiple = null): void
{
    $ids = [];

    if (!empty($single)) {
        $ids[] = $single;
    }

    if (!empty($multiple)) {
        if (is_array($multiple)) {
            $ids = array_merge($ids, $multiple);
        } else {
            $ids = array_merge($ids, explode(',', (string) $multiple));
        }
    }

    $ids = collect($ids)
        ->map(fn ($id) => trim((string) $id))
        ->filter(fn ($id) => $id !== '' && is_numeric($id))
        ->map(fn ($id) => (int) $id)
        ->unique()
        ->values()
        ->all();

    if (!empty($ids)) {
        $q->where(function ($qq) use ($column, $ids) {
            foreach ($ids as $id) {
                $qq->orWhereRaw($column . '::jsonb @> ?::jsonb', [
                    json_encode([$id])
                ]);
            }
        });
    }
}
}
