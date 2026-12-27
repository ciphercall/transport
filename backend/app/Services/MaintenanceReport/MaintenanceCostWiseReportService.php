<?php

namespace App\Services\MaintenanceReport;

use Illuminate\Support\Facades\DB;

class MaintenanceCostWiseReportService
{
    public function report(array $filters): array
    {
        $rows = $this->jobSummaryQuery($filters, true)
            ->orderByDesc('grand_total')
            ->orderByDesc('job_date')
            ->orderByDesc('job_id')
            ->get();

        $data = $rows->map(function ($row) {
            $arr = (array) $row;

            if (isset($arr['parts'])) {
                $arr['parts'] = is_string($arr['parts'])
                    ? (json_decode($arr['parts'], true) ?: [])
                    : $arr['parts'];
            }

            if (isset($arr['maintenance_request_parts'])) {
                $arr['maintenance_request_parts'] = is_string($arr['maintenance_request_parts'])
                    ? (json_decode($arr['maintenance_request_parts'], true) ?: [])
                    : $arr['maintenance_request_parts'];
            }

            if (isset($arr['vehicle_fuel_type'])) {
                $arr['vehicle_fuel_type'] = is_string($arr['vehicle_fuel_type'])
                    ? (json_decode($arr['vehicle_fuel_type'], true) ?: [])
                    : $arr['vehicle_fuel_type'];
            }

            $arr['cost_level'] = $this->costLevel((float) ($arr['grand_total'] ?? 0));
            $arr['cost_breakdown'] = $this->costBreakdownForRow($arr);

            return $arr;
        })->values();

        return [
            'success' => true,
            'message' => 'Maintenance cost wise report loaded successfully.',
            'summary' => $this->summary($filters),
            'charts' => [
                'costBreakdown'    => $this->costBreakdown($filters),
                'costRangeWise'    => $this->costRangeWise($filters),
                'vehicleCostWise'  => $this->vehicleCostWise($filters),
                'workshopCostWise' => $this->workshopCostWise($filters),
                'issueTypeCostWise'=> $this->issueTypeCostWise($filters),
                'partCostWise'     => $this->partCostWise($filters),
                'monthWise'        => $this->monthWise($filters),
            ],
            'data' => $data,
            'count' => $data->count(),
            'filters' => $filters,
        ];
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
                MAX(vmr."vehicleRegNo") AS vehicle_reg_no,
                MAX(vmr."vehicleNumberPlate") AS vehicle_number_plate,
                MAX(vmr."vehicleChassisNumber") AS vehicle_chassis_number,
                MAX(vmr."vehicleEngineNo") AS vehicle_engine_no,

                MAX(vmr."vehicleCompanyId") AS vehicle_company_id,
                MAX(vmr."vehicleTypeId") AS vehicle_type_id,
                MAX(vmr."vehicleModelId") AS vehicle_model_id,
                MAX(vmr."vehicleSize") AS vehicle_size,
                MAX(vmr."vehicleCc") AS vehicle_cc,
                MAX(vmr."vehiclePurchaseDate") AS vehicle_purchase_date,
                MAX(vmr."vehicleOwnership") AS vehicle_ownership,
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
                MAX(vmr."vehicleStatus") AS vehicle_status,

                MAX(vmr."sector_id") AS sector_id,
                MAX(vmr."sectorName") AS sector_name,

                MAX(vmr."workshop_id") AS workshop_id,
                MAX(vmr."workshopName") AS workshop_name,

                MAX((vmr."issue_type"::jsonb ->> 0)::bigint) AS issue_type_id,
                MAX(vmr."issueTypeName"::text) AS issue_type_name,

                MAX(vmr."mechanic_id") AS mechanic_id,
                MAX(vmr."mechanicName") AS mechanic_name,

                MAX(vmr."performed_by") AS performed_by,
                MAX(vmr."performedByName") AS performed_by_name,

                MAX(vmr."requestVehicleId") AS request_vehicle_id,
                MAX(vmr."requestVehicleNo") AS request_vehicle_no,
                MAX(vmr."requestDriverId") AS request_driver_id,
                MAX(vmr."requestDriverName") AS request_driver_name,
                MAX(vmr."requestDate") AS request_date,
                MAX(vmr."requestPriority") AS request_priority,
                MAX(vmr."requestStatus") AS request_status,
                MAX(vmr."requestDescription") AS request_description,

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
            COUNT(*) AS total_jobs,
            COUNT(DISTINCT vehicle_id) AS total_vehicles,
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
            COALESCE(MAX(grand_total), 0) AS highest_job_cost,
            COALESCE(MIN(grand_total), 0) AS lowest_job_cost,

            COUNT(*) FILTER (WHERE COALESCE(grand_total, 0) = 0) AS zero_cost_jobs,
            COUNT(*) FILTER (WHERE COALESCE(grand_total, 0) > 0 AND COALESCE(grand_total, 0) <= 10000) AS low_cost_jobs,
            COUNT(*) FILTER (WHERE COALESCE(grand_total, 0) > 10000 AND COALESCE(grand_total, 0) <= 50000) AS medium_cost_jobs,
            COUNT(*) FILTER (WHERE COALESCE(grand_total, 0) > 50000) AS high_cost_jobs,

            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'open') AS open_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'pending') AS pending_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'completed') AS completed_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'billed') AS billed_jobs,
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'cancelled') AS cancelled_jobs
        SQL)->first();

        return (array) $row;
    }

    private function costBreakdown(array $filters): array
    {
        $row = DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                COALESCE(SUM(labor_cost), 0) AS labor_cost,
                COALESCE(SUM(parts_cost), 0) AS parts_cost,
                COALESCE(SUM(other_cost), 0) AS other_cost,
                COALESCE(SUM(tax), 0) AS tax,
                COALESCE(SUM(discount), 0) AS discount,
                COALESCE(SUM(grand_total), 0) AS grand_total
            SQL)
            ->first();

        $grand = (float) ($row->grand_total ?? 0);

        return [
            [
                'cost_type' => 'labor_cost',
                'label' => 'Labor Cost',
                'amount' => (float) ($row->labor_cost ?? 0),
                'percent' => $this->percent((float) ($row->labor_cost ?? 0), $grand),
            ],
            [
                'cost_type' => 'parts_cost',
                'label' => 'Parts Cost',
                'amount' => (float) ($row->parts_cost ?? 0),
                'percent' => $this->percent((float) ($row->parts_cost ?? 0), $grand),
            ],
            [
                'cost_type' => 'other_cost',
                'label' => 'Other Cost',
                'amount' => (float) ($row->other_cost ?? 0),
                'percent' => $this->percent((float) ($row->other_cost ?? 0), $grand),
            ],
            [
                'cost_type' => 'tax',
                'label' => 'Tax',
                'amount' => (float) ($row->tax ?? 0),
                'percent' => $this->percent((float) ($row->tax ?? 0), $grand),
            ],
            [
                'cost_type' => 'discount',
                'label' => 'Discount',
                'amount' => (float) ($row->discount ?? 0),
                'percent' => $this->percent((float) ($row->discount ?? 0), $grand),
            ],
        ];
    }

    private function costRangeWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                CASE
                    WHEN COALESCE(grand_total, 0) = 0 THEN 'zero'
                    WHEN COALESCE(grand_total, 0) > 0 AND COALESCE(grand_total, 0) <= 10000 THEN 'low'
                    WHEN COALESCE(grand_total, 0) > 10000 AND COALESCE(grand_total, 0) <= 50000 THEN 'medium'
                    ELSE 'high'
                END AS cost_range,
                COUNT(*) AS total_jobs,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupByRaw('1')
            ->orderByDesc('total_amount')
            ->get();
    }

    private function vehicleCostWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                vehicle_id,
                vehicle_no,
                vehicle_reg_no,
                vehicle_number_plate,
                vehicle_status,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(labor_cost), 0) AS labor_cost,
                COALESCE(SUM(parts_cost), 0) AS parts_cost,
                COALESCE(SUM(other_cost), 0) AS other_cost,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('vehicle_id', 'vehicle_no', 'vehicle_reg_no', 'vehicle_number_plate', 'vehicle_status')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();
    }

    private function workshopCostWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                workshop_id,
                workshop_name,
                COUNT(*) AS total_jobs,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('workshop_id', 'workshop_name')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();
    }

    private function issueTypeCostWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                issue_type_id,
                issue_type_name,
                COUNT(*) AS total_jobs,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('issue_type_id', 'issue_type_name')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();
    }

    private function partCostWise(array $filters)
    {
        $q = DB::table('view_t_maintenance_vehicle_report as vmr');

        $this->applyFilters($q, $filters);

        return $q->selectRaw(<<<SQL
                vmr."part_id" AS part_id,
                MAX(vmr."partNameRef") AS part_name_ref,
                MAX(vmr."part_name") AS part_name,
                MAX(vmr."part_type") AS part_type,
                MAX(vmr."unit") AS unit,
                COUNT(DISTINCT vmr."jobId") AS total_jobs,
                COUNT(DISTINCT vmr."vehicle_id") AS total_vehicles,
                COALESCE(SUM(vmr."quantity"), 0) AS total_quantity,
                COALESCE(SUM(vmr."total_price"), 0) AS total_amount
            SQL)
            ->whereNotNull('vmr.part_id')
            ->groupByRaw('vmr."part_id"')
            ->orderByDesc('total_amount')
            ->limit(20)
            ->get();
    }

    private function monthWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                TO_CHAR(job_date, 'YYYY-MM') AS month,
                COUNT(*) AS total_jobs,
                COUNT(DISTINCT vehicle_id) AS total_vehicles,
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->whereNotNull('job_date')
            ->groupByRaw("TO_CHAR(job_date, 'YYYY-MM')")
            ->orderBy('month')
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

        if (!empty($filters['costType']) && strtolower($filters['costType']) !== 'all') {
            $costType = strtolower($filters['costType']);

            if ($costType === 'labor') {
                $q->whereRaw('COALESCE(vmr."labor_cost", 0) > 0');
            } elseif ($costType === 'parts') {
                $q->whereRaw('COALESCE(vmr."parts_cost", 0) > 0');
            } elseif ($costType === 'other') {
                $q->whereRaw('COALESCE(vmr."other_cost", 0) > 0');
            } elseif ($costType === 'tax') {
                $q->whereRaw('COALESCE(vmr."tax", 0) > 0');
            } elseif ($costType === 'discount') {
                $q->whereRaw('COALESCE(vmr."discount", 0) > 0');
            } elseif ($costType === 'grand') {
                $q->whereRaw('COALESCE(vmr."grand_total", 0) > 0');
            }
        }

        if (!empty($filters['costRange']) && strtolower($filters['costRange']) !== 'all') {
            $range = strtolower($filters['costRange']);

            if ($range === 'zero') {
                $q->whereRaw('COALESCE(vmr."grand_total", 0) = 0');
            } elseif ($range === 'low') {
                $q->whereRaw('COALESCE(vmr."grand_total", 0) > 0 AND COALESCE(vmr."grand_total", 0) <= 10000');
            } elseif ($range === 'medium') {
                $q->whereRaw('COALESCE(vmr."grand_total", 0) > 10000 AND COALESCE(vmr."grand_total", 0) <= 50000');
            } elseif ($range === 'high') {
                $q->whereRaw('COALESCE(vmr."grand_total", 0) > 50000');
            }
        }

        if (isset($filters['isWarranty']) && $filters['isWarranty'] !== '') {
            $isWarranty = filter_var($filters['isWarranty'], FILTER_VALIDATE_BOOLEAN);
            $q->whereRaw('vmr."is_warranty" = ?', [$isWarranty]);
        }

        $this->whereAmountRange($q, 'vmr."grand_total"', $filters['minCost'] ?? null, $filters['maxCost'] ?? null);
        $this->whereAmountRange($q, 'vmr."labor_cost"', $filters['minLaborCost'] ?? null, $filters['maxLaborCost'] ?? null);
        $this->whereAmountRange($q, 'vmr."parts_cost"', $filters['minPartsCost'] ?? null, $filters['maxPartsCost'] ?? null);
        $this->whereAmountRange($q, 'vmr."other_cost"', $filters['minOtherCost'] ?? null, $filters['maxOtherCost'] ?? null);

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

    private function whereAmountRange($q, string $column, $min = null, $max = null): void
    {
        if ($min !== null && $min !== '') {
            $q->whereRaw("COALESCE({$column}, 0) >= ?", [(float) $min]);
        }

        if ($max !== null && $max !== '') {
            $q->whereRaw("COALESCE({$column}, 0) <= ?", [(float) $max]);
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

    private function percent(float $amount, float $total): float
    {
        if ($total <= 0) {
            return 0;
        }

        return round(($amount / $total) * 100, 2);
    }

    private function costLevel(float $amount): string
    {
        if ($amount <= 0) {
            return 'zero';
        }

        if ($amount <= 10000) {
            return 'low';
        }

        if ($amount <= 50000) {
            return 'medium';
        }

        return 'high';
    }

    private function costBreakdownForRow(array $row): array
    {
        $grand = (float) ($row['grand_total'] ?? 0);

        return [
            'labor' => [
                'amount' => (float) ($row['labor_cost'] ?? 0),
                'percent' => $this->percent((float) ($row['labor_cost'] ?? 0), $grand),
            ],
            'parts' => [
                'amount' => (float) ($row['parts_cost'] ?? 0),
                'percent' => $this->percent((float) ($row['parts_cost'] ?? 0), $grand),
            ],
            'other' => [
                'amount' => (float) ($row['other_cost'] ?? 0),
                'percent' => $this->percent((float) ($row['other_cost'] ?? 0), $grand),
            ],
            'tax' => [
                'amount' => (float) ($row['tax'] ?? 0),
                'percent' => $this->percent((float) ($row['tax'] ?? 0), $grand),
            ],
            'discount' => [
                'amount' => (float) ($row['discount'] ?? 0),
                'percent' => $this->percent((float) ($row['discount'] ?? 0), $grand),
            ],
        ];
    }
}