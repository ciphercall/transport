<?php

namespace App\Services\MaintenanceReport;

use Illuminate\Support\Facades\DB;

class MaintenanceGeneralReportService
{
    public function report(array $filters): array
    {
        $rows = $this->jobSummaryQuery($filters, true)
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

            return $arr;
        })->values();

        return [
            'success' => true,
            'message' => 'Maintenance general report loaded successfully.',
            'summary' => $this->summary($filters),
            'charts' => [
                'statusWise'   => $this->statusWise($filters),
                'vehicleWise'  => $this->vehicleWise($filters),
                'workshopWise' => $this->workshopWise($filters),
            ],
            'data' => $data,
            'count' => $data->count(),
            'filters' => $filters,
        ];
    }

    private function jobSummaryQuery(array $filters, bool $withParts = false)
    {
        $q = DB::table('view_t_maintenance_requests as vmr');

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

                MAX(vmr."requestWorkshopId") AS request_workshop_id,
                MAX(vmr."requestWorkshopName") AS request_workshop_name,

                MAX(vmr."requestDate") AS request_date,
                MAX((vmr."requestIssueTypeId"::jsonb ->> 0)::bigint) AS request_issue_type_id,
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

                MAX(vmr."requestCreatedById") AS request_created_by_id,
                MAX(vmr."requestCreatedByName") AS request_created_by_name,
                MAX(vmr."requestApprovedById") AS request_approved_by_id,
                MAX(vmr."requestApprovedByName") AS request_approved_by_name,

                MAX(vmr."requestCreatedAt") AS request_created_at,
                MAX(vmr."requestUpdatedAt") AS request_updated_at,

                COALESCE(MAX(vmr."labor_cost"), 0) AS labor_cost,
                COALESCE(MAX(vmr."parts_cost"), 0) AS parts_cost,
                COALESCE(MAX(vmr."other_cost"), 0) AS other_cost,
                COALESCE(MAX(vmr."discount"), 0) AS discount,
                COALESCE(MAX(vmr."tax"), 0) AS tax,
                COALESCE(MAX(vmr."grand_total"), 0) AS grand_total,

                COUNT(DISTINCT vmr."partRowId") FILTER (WHERE vmr."partRowId" IS NOT NULL) AS parts_count,
                COALESCE(SUM(CASE WHEN vmr."partRowId" IS NOT NULL THEN vmr."quantity" ELSE 0 END), 0) AS total_part_quantity,
                COALESCE(SUM(CASE WHEN vmr."partRowId" IS NOT NULL THEN vmr."total_price" ELSE 0 END), 0) AS total_parts_price,

                MAX(vmr."cr_by") AS created_by_id,
                MAX(vmr."createdByName") AS created_by_name,

                MAX(vmr."auth_by") AS authorized_by_id,
                MAX(vmr."authorizedByName") AS authorized_by_name,

                MAX(vmr."app_by") AS approved_by_id,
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
            COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'cancelled') AS cancelled_jobs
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
                COALESCE(SUM(grand_total), 0) AS total_amount
            SQL)
            ->groupBy('status')
            ->orderByDesc('total_jobs')
            ->get();
    }

    private function vehicleWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                vehicle_id,
                vehicle_no,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(grand_total), 0) AS total_amount,
                COALESCE(SUM(parts_count), 0) AS total_parts
            SQL)
            ->groupBy('vehicle_id', 'vehicle_no')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();
    }

    private function workshopWise(array $filters)
    {
        return DB::query()
            ->fromSub($this->jobSummaryQuery($filters, false), 'x')
            ->selectRaw(<<<SQL
                workshop_id,
                workshop_name,
                COUNT(*) AS total_jobs,
                COALESCE(SUM(grand_total), 0) AS total_amount,
                COALESCE(SUM(parts_count), 0) AS total_parts
            SQL)
            ->groupBy('workshop_id', 'workshop_name')
            ->orderByDesc('total_amount')
            ->limit(10)
            ->get();
    }

    private function applyFilters($q, array $filters): void
    {
        $dateType = strtolower((string)($filters['dateType'] ?? 'job'));

        $startDate = $filters['startDate'] ?? now()->subDays(30)->format('Y-m-d');
        $endDate   = $filters['endDate'] ?? now()->format('Y-m-d');

        $dateColumn = match ($dateType) {
            'request' => 'vmr."requestDate"',
            'created' => 'vmr."jobCreatedAt"',
            default   => 'vmr."job_date"',
        };

        if ($startDate && $endDate) {
            $q->whereRaw("DATE({$dateColumn}) BETWEEN ? AND ?", [$startDate, $endDate]);
        }

        $this->whereIds($q, 'vmr."jobId"', $filters['jobId'] ?? null, $filters['jobIds'] ?? null);
        $this->whereIds($q, 'vmr."maintenanceRequestId"', $filters['maintenanceRequestId'] ?? null, $filters['maintenanceRequestIds'] ?? null);

        $this->whereIds($q, 'vmr."vehicle_id"', $filters['vehicleId'] ?? null, $filters['vehicleIds'] ?? null);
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
                $qq->whereRaw('vmr."job_no" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."job_title" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."job_description" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."vehicleNo" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."workshopName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."sectorName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."issueTypeName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."mechanicName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."performedByName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."requestVehicleNo" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."requestDriverName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."requestWorkshopName" ILIKE ?', [$like])
                    ->orWhereRaw('vmr."requestIssueTypeName" ILIKE ?', [$like])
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