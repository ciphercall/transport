<?php

namespace App\Services\Transport;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class VehicleDashboardReportService
{
    public function report(array $filters): array
{
    [$start, $end] = $this->dateRange($filters);

    $vehicles = $this->vehicles($filters);
    $tripAgg  = $this->tripAggregate($filters, $start, $end);
    $fuelAgg  = $this->fuelAggregate($filters, $start, $end);
    $maintAgg = $this->maintenanceAggregate($filters, $start, $end);
    $kmplAgg  = $this->kmplAggregate($filters);

    $data = $vehicles->map(function ($vehicle) use ($tripAgg, $fuelAgg, $maintAgg, $kmplAgg) {
        $vehicleId = (int) $vehicle->vehicle_id;

        $trip  = $tripAgg[$vehicleId] ?? null;
        $fuel  = $fuelAgg[$vehicleId] ?? null;
        $maint = $maintAgg[$vehicleId] ?? null;

        //
        $kmpl = $kmplAgg[$vehicleId] ?? null;

$totalKm = (float) ($trip->total_km ?? 0);

$insideFuelQty  = (float) ($fuel->fuel_qty ?? 0);
$outsideFuelQty = (float) ($trip->outside_fuel_qty ?? 0);
$totalFuelQty   = $insideFuelQty + $outsideFuelQty;

$insideFuelCost  = (float) ($fuel->fuel_cost ?? 0);
$outsideFuelCost = (float) ($trip->trip_fuel_cost ?? 0);
$totalFuelCost   = $insideFuelCost + $outsideFuelCost;

$standardKmpl = (float) ($kmpl->standard_kmpl ?? 0);
$actualKmpl   = $totalFuelQty > 0 ? ($totalKm / $totalFuelQty) : 0;

$kmplDiff = $actualKmpl - $standardKmpl;

$kmplStatus = 'no_data';

if ($actualKmpl > 0 && $standardKmpl > 0) {
    if ($actualKmpl >= $standardKmpl) {
        $kmplStatus = 'good';
    } elseif ($actualKmpl >= ($standardKmpl * 0.90)) {
        $kmplStatus = 'average';
    } else {
        $kmplStatus = 'low';
    }
}
        //

        $totalTrips = (int) ($trip->total_trips ?? 0);

        $income = (float) ($trip->income ?? 0);

        $supplierExpense = (float) ($trip->supplier_expense ?? 0);
        $driverBill      = (float) ($trip->driver_bill ?? 0);

        $tripFuelCost  = (float) ($trip->trip_fuel_cost ?? 0);
        $fuelIssueCost = (float) ($fuel->fuel_cost ?? 0);
        $fuelCost      = $tripFuelCost + $fuelIssueCost;

        $maintenanceCost = (float) ($maint->maintenance_cost ?? 0);

        $expense = $supplierExpense + $driverBill + $fuelCost + $maintenanceCost;

        $netProfitLoss = $income - $expense;
        $profit = $netProfitLoss > 0 ? $netProfitLoss : 0;
        $loss   = $netProfitLoss < 0 ? abs($netProfitLoss) : 0;

        return [
            'vehicleId' => $vehicleId,
            'vehicleNo' => $vehicle->vehicle_no,
            'numberPlate' => $vehicle->number_plate,

            'companyId' => $vehicle->company_id ? (int) $vehicle->company_id : null,
            'companyName' => $vehicle->company_name,

            'vehicleTypeId' => $vehicle->vehicle_type_id ? (int) $vehicle->vehicle_type_id : null,
            'vehicleTypeName' => $vehicle->vehicle_type_name,

            'ownership' => $vehicle->ownership,
            'fuelType' => $vehicle->fuel_type,
            'capacity' => $vehicle->capacity,
            'capacityUnit' => $vehicle->capacity_unit,
            // Calculation source: SUM(odometerEnd - odometerStart)
            'totalKm' => round($totalKm, 2),
            'currentOdometer' => $vehicle->current_odometer,
            'status' => $vehicle->status,

            'summary' => [
                'totalTrips' => $totalTrips,
                'income' => round($income, 2),
                'expense' => round($expense, 2),
                'profit' => round($profit, 2),
                'loss' => round($loss, 2),
                'netProfitLoss' => round($netProfitLoss, 2),
            ],

            'trip' => [
                'totalTrips' => $totalTrips,
                'completedTrips' => (int) ($trip->completed_trips ?? 0),
                'inTransitTrips' => (int) ($trip->in_transit_trips ?? 0),
                'cancelledTrips' => (int) ($trip->cancelled_trips ?? 0),
                'draftTrips' => (int) ($trip->draft_trips ?? 0),

                'totalKm' => round($totalKm, 2),
                'avgMileage' => round($actualKmpl, 2),
                'insideFuelQty' => round($insideFuelQty, 2),
                'outsideFuelQty' => round($outsideFuelQty, 2),
                'totalFuelQty' => round($totalFuelQty, 2),
                'trips' => $this->decodeJsonArray($trip->trip_list ?? null),
            ],

            'income' => [
                'customerBill' => round($income, 2),
            ],

            'expense' => [
                'supplierBill' => round($supplierExpense, 2),
                'driverBill' => round($driverBill, 2),
                'tripFuelCost' => round($tripFuelCost, 2),
                'fuelIssueCost' => round($fuelIssueCost, 2),
                'totalFuelCost' => round($fuelCost, 2),
                'maintenanceCost' => round($maintenanceCost, 2),
                'totalExpense' => round($expense, 2),
            ],

            'fuel' => [
                'totalIssue' => (int) ($fuel->total_issue ?? 0),

                'insideFuelQty' => round($insideFuelQty, 2),
                'insideFuelCost' => round($insideFuelCost, 2),

                'outsideFuelQty' => round($outsideFuelQty, 2),
                'outsideFuelCost' => round($outsideFuelCost, 2),

                'totalFuelQty' => round($totalFuelQty, 2),
                'totalFuelCost' => round($totalFuelCost, 2),

                'quantity' => round($totalFuelQty, 2),
                'cost' => round($totalFuelCost, 2),
            ],

            'kmpl' => [
                'standardKmpl' => round($standardKmpl, 2),
                'actualKmpl' => round($actualKmpl, 2),

                'totalKm' => round($totalKm, 2),

                'insideFuelQty' => round($insideFuelQty, 2),
                'outsideFuelQty' => round($outsideFuelQty, 2),
                'totalFuelQty' => round($totalFuelQty, 2),

                'insideFuelCost' => round($insideFuelCost, 2),
                'outsideFuelCost' => round($outsideFuelCost, 2),
                'totalFuelCost' => round($totalFuelCost, 2),

                'difference' => round($kmplDiff, 2),
                'status' => $kmplStatus,

                'standardDetails' => $this->decodeJsonArray($kmpl->standard_details ?? null),
            ],

            'maintenance' => [
                'totalJobs' => (int) ($maint->total_jobs ?? 0),
                'openJobs' => (int) ($maint->open_jobs ?? 0),
                'completedJobs' => (int) ($maint->completed_jobs ?? 0),
                'billedJobs' => (int) ($maint->billed_jobs ?? 0),
                'laborCost' => round((float) ($maint->labor_cost ?? 0), 2),
                'partsCost' => round((float) ($maint->parts_cost ?? 0), 2),
                'otherCost' => round((float) ($maint->other_cost ?? 0), 2),
                'grandTotal' => round($maintenanceCost, 2),
            ],

            'documents' => [
                'total' => (int) ($vehicle->total_documents ?? 0),
                'expired' => (int) ($vehicle->expired_documents ?? 0),
                'expiring' => (int) ($vehicle->expiring_documents ?? 0),
            ],
        ];
    })->values();

$idleVehicles = $this->idleVehicles($filters, $start, $end);

$summary = $this->summary($data);
$summary['totalIdleVehicles'] = count($idleVehicles);

    return [
        'filters' => [
            'startDate' => Carbon::parse($start)->toDateString(),
            'endDate' => Carbon::parse($end)->toDateString(),
            'companyId' => $filters['companyId'] ?? null,
            'sectorId' => $filters['sectorId'] ?? null,
            'vehicleId' => $filters['vehicleId'] ?? null,
            'status' => $filters['status'] ?? null,
        ],

        // 'cards' => $this->cards($data),
        'cards' => $this->cards($summary),

        // 'summary' => $this->summary($data),
        'summary' => $summary,

        'maintenance' => $this->maintenanceDashboard($data),

        'fuels' => $this->fuelsDashboard($data),

        'inventoryStock' => $this->inventoryStockSummary($filters, $start, $end),

        'topMaintenance' => $this->topMaintenance($data),

        // 'idleVehicles' => $this->idleVehicles($filters, $start, $end),
        'idleVehicles' => $idleVehicles,

        'charts' => [
            'topProfitVehicles' => $this->topProfitVehicles($data),
            'topLossVehicles' => $this->topLossVehicles($data),
            'topExpenseVehicles' => $this->topExpenseVehicles($data),
            'topFuels' => $this->topFuels($data),
            'vehicleStatusWise' => $this->vehicleStatusWise($data),
        ],

        'data' => $data,
    ];
}

    private function dateRange(array $filters): array
    {
        $start = !empty($filters['startDate'])
            ? Carbon::parse($filters['startDate'])->startOfDay()
            : now()->subMonth()->startOfDay();

        $end = !empty($filters['endDate'])
            ? Carbon::parse($filters['endDate'])->endOfDay()
            : now()->endOfDay();

        return [
            $start->toDateTimeString(),
            $end->toDateTimeString(),
        ];
    }
    private function vehicles(array $filters): Collection
    {
        $limit = (int) ($filters['limit'] ?? 200);

        $q = DB::table('view_t_vehicles as vv')
            ->selectRaw('
                vv."id"::bigint AS vehicle_id,

                MAX(vv."tVehicleNo"::text) AS vehicle_no,
                MAX(vv."numberPlate"::text) AS number_plate,

                MAX(vv."companyId") AS company_id,
                MAX(vv."companyName"::text) AS company_name,

                MAX(vv."vehicleTypeId") AS vehicle_type_id,
                MAX(vv."vehicleTypeName"::text) AS vehicle_type_name,

                MAX(vv."ownership"::text) AS ownership,
                MAX(vv."fuelType"::text) AS fuel_type,
                MAX(vv."capacity"::text) AS capacity,
                MAX(vv."capacityUnit"::text) AS capacity_unit,
                MAX(vv."currentOdometer") AS current_odometer,

                MAX(vv."status"::text) AS status,

                COUNT(DISTINCT vv."documentId") AS total_documents,

                COUNT(DISTINCT CASE
                    WHEN vv."docExpiryDate" IS NOT NULL
                    AND vv."docExpiryDate" < CURRENT_DATE
                    THEN vv."documentId"
                END) AS expired_documents,

                COUNT(DISTINCT CASE
                    WHEN vv."docExpiryDate" IS NOT NULL
                    AND vv."docExpiryDate" BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL \'30 days\'
                    THEN vv."documentId"
                END) AS expiring_documents
            ')
            ->groupByRaw('vv."id"');

        if (!empty($filters['companyId'])) {
            $q->whereRaw('vv."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['vehicleId'])) {
            $q->whereRaw('vv."id" = ?', [$filters['vehicleId']]);
        }

        if (!empty($filters['status'])) {
            $q->whereRaw('LOWER(vv."status"::text) = ?', [strtolower($filters['status'])]);
        }

        return $q
            ->orderByRaw('MAX(vv."id") DESC')
            ->limit($limit)
            ->get();
    }

    private function tripBase(array $filters, string $start, string $end)
    {
        $q = DB::table('view_trips as vt')
            ->leftJoin('sales_employees_flat as d_id', 'd_id.id', '=', 'vt.driverId')
            ->leftJoin('sales_employees_flat as d_emp', function ($join) {
                $join->whereRaw('d_emp."employeeId"::text = vt."driverId"::text');
            })
            ->selectRaw("
                vt.\"id\"::bigint AS trip_id,
                CONCAT('TP-', LPAD(vt.\"id\"::text, 4, '0')) AS trip_code,

                MAX(vt.\"vehicleId\") AS vehicle_id,
                MAX(vt.\"tVehicleNo\") AS vehicle_no,
                MAX(vt.\"vehicleNumber\") AS outside_vehicle_no,

                MAX(vt.\"driverId\") AS driver_id,

                COALESCE(
                    MAX(vt.\"driverName\"),
                    MAX(d_id.\"employeeName\"),
                    MAX(d_emp.\"employeeName\")
                ) AS driver_name,

                MAX(vt.\"tripTitle\") AS trip_title,
                MAX(vt.\"status\") AS status,

                COALESCE(MAX(vt.\"totalCustomerBill\"), 0) AS income,
                COALESCE(MAX(vt.\"totalSupplierBill\"), 0) AS supplier_expense,
                COALESCE(MAX(vt.\"tripSuspensAmount\"), 0) AS driver_bill,

                MAX(vt.\"odometerStart\") AS odometer_start,
                MAX(vt.\"odometerEnd\") AS odometer_end,

                CASE
                    WHEN MAX(vt.\"odometerEnd\") IS NOT NULL
                     AND MAX(vt.\"odometerStart\") IS NOT NULL
                     AND MAX(vt.\"odometerEnd\") > MAX(vt.\"odometerStart\")
                    THEN MAX(vt.\"odometerEnd\") - MAX(vt.\"odometerStart\")
                    ELSE COALESCE(MAX(vt.\"trip_km\"), 0)
                END AS trip_km,

                COALESCE(SUM(COALESCE(vt.\"fuelQty\", 0)), 0) AS outside_fuel_qty,
                COALESCE(SUM(COALESCE(vt.\"fuelTotalAmount\", 0)), 0) AS trip_fuel_cost
            ")
            ->whereRaw('vt."vehicleId" IS NOT NULL')
            ->whereBetween(DB::raw('vt."startDateTime"'), [$start, $end])
            ->groupByRaw('vt."id"');

        // only delivered trips
        $this->whereStatusIn(
            $q,
            $this->statusExpr('vt."status"'),
            $this->deliveredTripStatuses()
        );

        if (!empty($filters['companyId'])) {
            $q->whereRaw('vt."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['vehicleId'])) {
            $q->whereRaw('vt."vehicleId" = ?', [$filters['vehicleId']]);
        }

        return $q;
    }

    private function tripAggregate(array $filters, string $start, string $end): Collection
    {
        $base = $this->tripBase($filters, $start, $end);

        $statusExpr = "REPLACE(REPLACE(LOWER(COALESCE(status, '')), ' ', '_'), '-', '_')";

        return DB::query()
            ->fromSub($base, 'tr')
            ->selectRaw("
                vehicle_id,

                COUNT(*) AS total_trips,

                SUM(CASE WHEN {$statusExpr} IN ('complete', 'completed', 'delivered', 'approved') THEN 1 ELSE 0 END) AS completed_trips,
                SUM(CASE WHEN {$statusExpr} IN ('in_transit', 'transit', 'running', 'on_the_way', 'intransit') THEN 1 ELSE 0 END) AS in_transit_trips,
                SUM(CASE WHEN {$statusExpr} IN ('cancelled', 'canceled', 'declined') THEN 1 ELSE 0 END) AS cancelled_trips,
                SUM(CASE WHEN {$statusExpr} IN ('draft') THEN 1 ELSE 0 END) AS draft_trips,

                COALESCE(SUM(income), 0) AS income,
                COALESCE(SUM(supplier_expense), 0) AS supplier_expense,
                COALESCE(SUM(driver_bill), 0) AS driver_bill,

                COALESCE(SUM(trip_fuel_cost), 0) AS trip_fuel_cost,
                COALESCE(SUM(outside_fuel_qty), 0) AS outside_fuel_qty,

                COALESCE(SUM(trip_km), 0) AS total_km,

                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'tripId', trip_id,
                        'tripCode', trip_code,
                        'tripTitle', CONCAT(trip_code, ' - ', COALESCE(trip_title, '')),
                        'driverId', driver_id,
                        'driverName', driver_name,

                        'odometerStart', odometer_start,
                        'odometerEnd', odometer_end,
                        'km', trip_km,

                        'income', income,
                        'supplierExpense', supplier_expense,
                        'driverBill', driver_bill,

                        'outsideFuelQty', outside_fuel_qty,
                        'outsideFuelCost', trip_fuel_cost,

                        'status', status
                    )
                    ORDER BY trip_id DESC
                ) AS trip_list
            ")
            ->groupBy('vehicle_id')
            ->get()
            ->keyBy(function ($item) {
                return (int) $item->vehicle_id;
            });
    }
    private function fuelAggregate(array $filters, string $start, string $end): Collection
    {
        $q = DB::table('view_t_fuels as vf')
            ->join('t_trips as t', 't.id', '=', 'vf.tripId')
            ->selectRaw('
                vf."vehicleId" AS vehicle_id,
                COUNT(*) AS total_issue,
                COALESCE(SUM(vf."quantity"), 0) AS fuel_qty,
                COALESCE(SUM(vf."totalCost"), 0) AS fuel_cost
            ')
            ->whereNotNull('vf.vehicleId')

            // IMPORTANT:
            // Fuel calculation hobe selected date range er delivered trips er upor.
            // Tai issueDate na, trip startDateTime diye filter korbo.
            ->whereRaw('t."deleted_at" IS NULL')
            ->whereBetween(DB::raw('t."startDateTime"'), [$start, $end])

            ->groupByRaw('vf."vehicleId"');

        // inside fuel only valid
        $this->whereStatusIn(
            $q,
            $this->statusExpr('vf."status"'),
            ['valid']
        );

        // related trip only delivered
        $this->whereStatusIn(
            $q,
            $this->statusExpr('t."status"'),
            $this->deliveredTripStatuses()
        );

        if (!empty($filters['companyId'])) {
            $q->whereRaw('vf."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['sectorId'])) {
            $q->whereRaw('vf."stationId" = ?', [$filters['sectorId']]);
        }

        if (!empty($filters['vehicleId'])) {
            $q->whereRaw('vf."vehicleId" = ?', [$filters['vehicleId']]);
        }

        return $q->get()->keyBy(function ($item) {
            return (int) $item->vehicle_id;
        });
    }

    private function kmplAggregate(array $filters): Collection
{
    /*
    |--------------------------------------------------------------------------
    | Latest active KMPL setup per vehicle
    |--------------------------------------------------------------------------
    | t_vehicle_kmpl_sets:
    |   vehicle_id, record_date, status
    |
    | t_vehicle_kmpl_details:
    |   kmpl_set_id, fuel_type, standard_kmpl, is_active
    |--------------------------------------------------------------------------
    */

    $latestSet = DB::table('t_vehicle_kmpl_sets as ks')
        ->selectRaw('
            ks."vehicle_id" AS vehicle_id,
            MAX(ks."id") AS kmpl_set_id
        ')
        ->whereNotNull('ks.vehicle_id')
        ->where(function ($q) {
            $q->whereNull('ks.status')
                ->orWhereRaw('LOWER(ks."status"::text) IN (?, ?)', ['active', 'approved']);
        })
        ->groupBy('ks.vehicle_id');

    $q = DB::table('t_vehicle_kmpl_sets as ks')
        ->joinSub($latestSet, 'latest_ks', function ($join) {
            $join->on('latest_ks.kmpl_set_id', '=', 'ks.id');
        })
        ->leftJoin('t_vehicle_kmpl_details as kd', function ($join) {
            $join->on('kd.kmpl_set_id', '=', 'ks.id')
                ->where(function ($q) {
                    $q->whereNull('kd.is_active')
                        ->orWhere('kd.is_active', true);
                });
        })
        ->leftJoin('t_vehicles as tv', 'tv.id', '=', 'ks.vehicle_id')
        ->selectRaw('
            ks."vehicle_id" AS vehicle_id,
            MAX(ks."id") AS kmpl_set_id,
            MAX(ks."record_date") AS record_date,

            COALESCE(AVG(kd."standard_kmpl"), 0) AS standard_kmpl,

            COALESCE(
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        \'fuelType\', kd."fuel_type",
                        \'standardKmpl\', kd."standard_kmpl",
                        \'isActive\', kd."is_active"
                    )
                ) FILTER (WHERE kd."id" IS NOT NULL),
                \'[]\'::json
            ) AS standard_details
        ')
        ->groupBy('ks.vehicle_id');

    if (!empty($filters['companyId'])) {
        $q->whereRaw('tv."companyId" = ?', [$filters['companyId']]);
    }

    if (!empty($filters['vehicleId'])) {
        $q->whereRaw('ks."vehicle_id" = ?', [$filters['vehicleId']]);
    }

    return $q
        ->get()
        ->keyBy(function ($item) {
            return (int) $item->vehicle_id;
        });
}

private function maintenanceAggregate(array $filters, string $start, string $end): Collection
{
    $base = DB::table('view_t_maintenance as vm')
        ->selectRaw('
            vm."jobId"::bigint AS job_id,
            MAX(vm."vehicle_id") AS vehicle_id,
            MAX(vm."status") AS status,

            COALESCE(MAX(vm."labor_cost"), 0) AS labor_cost,
            COALESCE(MAX(vm."parts_cost"), 0) AS parts_cost,
            COALESCE(MAX(vm."other_cost"), 0) AS other_cost,
            COALESCE(MAX(vm."grand_total"), 0) AS grand_total
        ')
        ->whereNotNull('vm.vehicle_id')
        ->whereBetween(DB::raw('vm."job_date"'), [
            Carbon::parse($start)->toDateString(),
            Carbon::parse($end)->toDateString(),
        ])
        ->groupByRaw('vm."jobId"');

    // only completed maintenance
    $this->whereStatusIn(
        $base,
        $this->statusExpr('vm."status"'),
        ['completed', 'complete']
    );

    if (!empty($filters['sectorId'])) {
        $base->whereRaw('vm."sector_id" = ?', [$filters['sectorId']]);
    }

    if (!empty($filters['vehicleId'])) {
        $base->whereRaw('vm."vehicle_id" = ?', [$filters['vehicleId']]);
    }

    return DB::query()
        ->fromSub($base, 'm')
        ->selectRaw('
            vehicle_id,

            COUNT(*) AS total_jobs,

            0 AS open_jobs,
            COUNT(*) AS completed_jobs,
            0 AS billed_jobs,

            COALESCE(SUM(labor_cost), 0) AS labor_cost,
            COALESCE(SUM(parts_cost), 0) AS parts_cost,
            COALESCE(SUM(other_cost), 0) AS other_cost,
            COALESCE(SUM(grand_total), 0) AS maintenance_cost
        ')
        ->groupBy('vehicle_id')
        ->get()
        ->keyBy(function ($item) {
            return (int) $item->vehicle_id;
        });
}

    private function summary(Collection $data): array
    {
        $totalVehicles = $data->count();

        $totalTrips = $data->sum(fn ($row) => $row['trip']['totalTrips']);
        $income = $data->sum(fn ($row) => $row['summary']['income']);
        $expense = $data->sum(fn ($row) => $row['summary']['expense']);
        $profit = $data->sum(fn ($row) => $row['summary']['profit']);
        $loss = $data->sum(fn ($row) => $row['summary']['loss']);
        $totalKm = $data->sum(fn ($row) => $row['kmpl']['totalKm'] ?? 0);
        $totalFuelQty = $data->sum(fn ($row) => $row['kmpl']['totalFuelQty'] ?? 0);

        $avgActualKmpl = $totalFuelQty > 0 ? ($totalKm / $totalFuelQty) : 0;

        $avgStandardKmpl = $data
        ->filter(fn ($row) => ($row['kmpl']['standardKmpl'] ?? 0) > 0)
        ->avg(fn ($row) => $row['kmpl']['standardKmpl']);

        return [
            'totalVehicles' => $totalVehicles,
            'activeVehicles' => $data->filter(fn ($row) => strtolower((string) $row['status']) === 'active')->count(),
            'inactiveVehicles' => $data->filter(fn ($row) => strtolower((string) $row['status']) === 'inactive')->count(),

            'totalTrips' => (int) $totalTrips,
            'totalIncome' => round((float) $income, 2),
            'totalExpense' => round((float) $expense, 2),
            'totalProfit' => round((float) $profit, 2),
            'totalLoss' => round((float) $loss, 2),
            'netProfitLoss' => round((float) ($income - $expense), 2),

            'totalFuelCost' => round((float) $data->sum(fn ($row) => $row['expense']['totalFuelCost']), 2),
            'totalMaintenanceCost' => round((float) $data->sum(fn ($row) => $row['maintenance']['grandTotal']), 2),
            'totalDriverBill' => round((float) $data->sum(fn ($row) => $row['expense']['driverBill']), 2),
            'totalKm' => round((float) $totalKm, 2),
            'totalFuelQty' => round((float) $totalFuelQty, 2),
            'avgActualKmpl' => round((float) $avgActualKmpl, 2),
            'avgStandardKmpl' => round((float) ($avgStandardKmpl ?? 0), 2),
        ];
    }

    private function cards(array $summary): array
    {
        return [
            [
                'key' => 'totalVehicles',
                'label' => 'Total Vehicles',
                'value' => $summary['totalVehicles'] ?? 0,
            ],
            [
                'key' => 'totalIdleVehicles',
                'label' => 'Idle Vehicles',
                'value' => $summary['totalIdleVehicles'] ?? 0,
            ],
            [
                'key' => 'totalTrips',
                'label' => 'Total Trips',
                'value' => $summary['totalTrips'] ?? 0,
            ],
            [
                'key' => 'totalIncome',
                'label' => 'Total Income',
                'value' => $summary['totalIncome'] ?? 0,
            ],
            [
                'key' => 'totalExpense',
                'label' => 'Total Expense',
                'value' => $summary['totalExpense'] ?? 0,
            ],
            [
                'key' => 'totalProfit',
                'label' => 'Total Profit',
                'value' => $summary['totalProfit'] ?? 0,
            ],
            [
                'key' => 'totalLoss',
                'label' => 'Total Loss',
                'value' => $summary['totalLoss'] ?? 0,
            ],
            [
                'key' => 'maintenanceCost',
                'label' => 'Maintenance Cost',
                'value' => $summary['totalMaintenanceCost'] ?? 0,
            ],
            [
                'key' => 'fuelCost',
                'label' => 'Fuel Cost',
                'value' => $summary['totalFuelCost'] ?? 0,
            ],
            [
                'key' => 'totalFuelQty',
                'label' => 'Total Fuel Qty',
                'value' => $summary['totalFuelQty'] ?? 0,
            ],
        ];
    }
    private function topProfitVehicles(Collection $data): array
    {
        return $data
            ->filter(fn ($row) => $row['summary']['profit'] > 0)
            ->sortByDesc(fn ($row) => $row['summary']['profit'])
            ->take(10)
            ->map(fn ($row) => [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'value' => $row['summary']['profit'],
            ])
            ->values()
            ->toArray();
    }

    private function topLossVehicles(Collection $data): array
    {
        return $data
            ->filter(fn ($row) => $row['summary']['loss'] > 0)
            ->sortByDesc(fn ($row) => $row['summary']['loss'])
            ->take(10)
            ->map(fn ($row) => [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'value' => $row['summary']['loss'],
            ])
            ->values()
            ->toArray();
    }

    private function topExpenseVehicles(Collection $data): array
    {
        return $data
            ->sortByDesc(fn ($row) => $row['summary']['expense'])
            ->take(10)
            ->map(fn ($row) => [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'value' => $row['summary']['expense'],
            ])
            ->values()
            ->toArray();
    }

    private function maintenanceDashboard(Collection $data): array
    {
        $totalJobs = $data->sum(fn ($row) => $row['maintenance']['totalJobs']);
        $openJobs = $data->sum(fn ($row) => $row['maintenance']['openJobs']);
        $completedJobs = $data->sum(fn ($row) => $row['maintenance']['completedJobs']);
        $billedJobs = $data->sum(fn ($row) => $row['maintenance']['billedJobs']);
        $grandTotal = $data->sum(fn ($row) => $row['maintenance']['grandTotal']);

        return [
            'cards' => [
                [
                    'key' => 'totalJobs',
                    'label' => 'Total Jobs',
                    'value' => (int) $totalJobs,
                ],
                [
                    'key' => 'openJobs',
                    'label' => 'Open Jobs',
                    'value' => (int) $openJobs,
                ],
                [
                    'key' => 'completedJobs',
                    'label' => 'Completed Jobs',
                    'value' => (int) $completedJobs,
                ],
                [
                    'key' => 'billedJobs',
                    'label' => 'Billed Jobs',
                    'value' => (int) $billedJobs,
                ],
                [
                    'key' => 'grandTotal',
                    'label' => 'Maintenance Cost',
                    'value' => round((float) $grandTotal, 2),
                ],
            ],
        ];
    }

    private function fuelsDashboard(Collection $data): array
    {
        $totalIssue = $data->sum(fn ($row) => $row['fuel']['totalIssue']);

        $insideFuelQty = $data->sum(fn ($row) => $row['fuel']['insideFuelQty']);
        $insideFuelCost = $data->sum(fn ($row) => $row['fuel']['insideFuelCost']);

        $outsideFuelQty = $data->sum(fn ($row) => $row['fuel']['outsideFuelQty']);
        $outsideFuelCost = $data->sum(fn ($row) => $row['fuel']['outsideFuelCost']);

        $totalFuelQty = $insideFuelQty + $outsideFuelQty;
        $totalFuelCost = $insideFuelCost + $outsideFuelCost;

        return [
            'cards' => [
                [
                    'key' => 'totalIssue',
                    'label' => 'Inside Fuel Issue',
                    'value' => (int) $totalIssue,
                ],
                [
                    'key' => 'insideFuelQty',
                    'label' => 'Inside Fuel Qty',
                    'value' => round((float) $insideFuelQty, 2),
                ],
                [
                    'key' => 'insideFuelCost',
                    'label' => 'Inside Fuel Cost',
                    'value' => round((float) $insideFuelCost, 2),
                ],
                [
                    'key' => 'outsideFuelQty',
                    'label' => 'Outside Fuel Qty',
                    'value' => round((float) $outsideFuelQty, 2),
                ],
                [
                    'key' => 'outsideFuelCost',
                    'label' => 'Outside Fuel Cost',
                    'value' => round((float) $outsideFuelCost, 2),
                ],
                [
                    'key' => 'totalFuelQty',
                    'label' => 'Total Fuel Qty',
                    'value' => round((float) $totalFuelQty, 2),
                ],
                [
                    'key' => 'totalFuelCost',
                    'label' => 'Total Fuel Cost',
                    'value' => round((float) $totalFuelCost, 2),
                ],
            ],

            'totals' => [
                'totalIssue' => (int) $totalIssue,

                'insideFuelQty' => round((float) $insideFuelQty, 2),
                'insideFuelCost' => round((float) $insideFuelCost, 2),

                'outsideFuelQty' => round((float) $outsideFuelQty, 2),
                'outsideFuelCost' => round((float) $outsideFuelCost, 2),

                'totalFuelQty' => round((float) $totalFuelQty, 2),
                'totalFuelCost' => round((float) $totalFuelCost, 2),

                // old frontend support
                'quantity' => round((float) $totalFuelQty, 2),
                'cost' => round((float) $totalFuelCost, 2),
                'fuelIssueCost' => round((float) $insideFuelCost, 2),
                'tripFuelCost' => round((float) $outsideFuelCost, 2),
            ],
        ];
    }

    private function topMaintenance(Collection $data): array
    {
        return $data
            ->filter(fn ($row) => (float) $row['maintenance']['grandTotal'] > 0)
            ->sortByDesc(fn ($row) => (float) $row['maintenance']['grandTotal'])
            ->take(10)
            ->map(function ($row) {
                $maintenanceCost = round((float) $row['maintenance']['grandTotal'], 2);

                return [
                    'vehicleId' => $row['vehicleId'],
                    'vehicleNo' => $row['vehicleNo'],

                    // chart/table value support
                    'value' => $maintenanceCost,

                    'numberPlate' => $row['numberPlate'],
                    'vehicleTypeName' => $row['vehicleTypeName'],
                    'companyName' => $row['companyName'],

                    'totalJobs' => $row['maintenance']['totalJobs'],
                    'openJobs' => $row['maintenance']['openJobs'],
                    'completedJobs' => $row['maintenance']['completedJobs'],
                    'billedJobs' => $row['maintenance']['billedJobs'],

                    'laborCost' => $row['maintenance']['laborCost'],
                    'partsCost' => $row['maintenance']['partsCost'],
                    'otherCost' => $row['maintenance']['otherCost'],

                    'maintenanceCost' => $maintenanceCost,
                ];
            })
            ->values()
            ->toArray();
    }

private function topFuels(Collection $data): array
{
    return $data
        ->filter(fn ($row) => (float) ($row['fuel']['totalFuelCost'] ?? 0) > 0)
        ->sortByDesc(fn ($row) => (float) ($row['fuel']['totalFuelCost'] ?? 0))
        ->take(10)
        ->map(function ($row) {
            return [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'numberPlate' => $row['numberPlate'],
                'vehicleTypeName' => $row['vehicleTypeName'],
                'companyName' => $row['companyName'],

                'totalIssue' => $row['fuel']['totalIssue'] ?? 0,

                'insideFuelQty' => $row['fuel']['insideFuelQty'] ?? 0,
                'insideFuelCost' => $row['fuel']['insideFuelCost'] ?? 0,

                'outsideFuelQty' => $row['fuel']['outsideFuelQty'] ?? 0,
                'outsideFuelCost' => $row['fuel']['outsideFuelCost'] ?? 0,

                'totalFuelQty' => $row['fuel']['totalFuelQty'] ?? 0,
                'totalFuelCost' => $row['fuel']['totalFuelCost'] ?? 0,
            ];
        })
        ->values()
        ->toArray();
}

private function idleVehicles(array $filters, string $start, string $end): array
{
    $limit = (int) ($filters['limit'] ?? 200);

    $q = DB::table('view_t_vehicles as vv')
        ->selectRaw('
            vv."id"::bigint AS vehicle_id,

            MAX(vv."tVehicleNo"::text) AS vehicle_no,
            MAX(vv."numberPlate"::text) AS number_plate,

            MAX(vv."companyId") AS company_id,
            MAX(vv."companyName"::text) AS company_name,

            MAX(vv."vehicleTypeId") AS vehicle_type_id,
            MAX(vv."vehicleTypeName"::text) AS vehicle_type_name,

            MAX(vv."ownership"::text) AS ownership,
            MAX(vv."fuelType"::text) AS fuel_type,

            MAX(vv."capacity"::text) AS capacity,
            MAX(vv."capacityUnit"::text) AS capacity_unit,

            MAX(vv."currentOdometer") AS current_odometer,
            MAX(vv."status"::text) AS status,

            COUNT(DISTINCT vv."documentId") AS total_documents,

            COUNT(DISTINCT CASE
                WHEN vv."docExpiryDate" IS NOT NULL
                AND vv."docExpiryDate" < CURRENT_DATE
                THEN vv."documentId"
            END) AS expired_documents,

            COUNT(DISTINCT CASE
                WHEN vv."docExpiryDate" IS NOT NULL
                AND vv."docExpiryDate" BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL \'30 days\'
                THEN vv."documentId"
            END) AS expiring_documents
        ')
        ->groupByRaw('vv."id"')

        // selected date range e ei vehicle er kono active trip thakbe na
        ->whereNotExists(function ($sub) use ($filters, $start, $end) {
            $sub->selectRaw('1')
                ->from('t_trips as t')
                ->whereRaw('t."vehicleId" = vv."id"')

                // FIXED: whereNull('t."deleted_at"') use korben na
                ->whereRaw('t."deleted_at" IS NULL')

                ->whereBetween(DB::raw('t."startDateTime"'), [$start, $end])

                // cancelled / archived trip ignore korbe
                ->whereRaw("
                    REPLACE(REPLACE(LOWER(COALESCE(t.\"status\"::text, '')), ' ', '_'), '-', '_')
                    NOT IN ('cancelled', 'canceled', 'archived')
                ");

            if (!empty($filters['companyId'])) {
                $sub->whereRaw('t."companyId" = ?', [$filters['companyId']]);
            }
        });

    if (!empty($filters['companyId'])) {
        $q->whereRaw('vv."companyId" = ?', [$filters['companyId']]);
    }

    if (!empty($filters['vehicleId'])) {
        $q->whereRaw('vv."id" = ?', [$filters['vehicleId']]);
    }

    if (!empty($filters['status'])) {
        $q->whereRaw('LOWER(vv."status"::text) = ?', [strtolower($filters['status'])]);
    } else {
        // default only active vehicles
        $q->whereRaw("LOWER(COALESCE(vv.\"status\"::text, '')) = ?", ['active']);
    }

    return $q
        ->orderByRaw('MAX(vv."tVehicleNo"::text) ASC NULLS LAST')
        ->limit($limit)
        ->get()
        ->map(function ($row) {
            return [
                'vehicleId' => (int) $row->vehicle_id,
                'vehicleNo' => $row->vehicle_no,
                'numberPlate' => $row->number_plate,

                'companyId' => $row->company_id ? (int) $row->company_id : null,
                'companyName' => $row->company_name,

                'vehicleTypeId' => $row->vehicle_type_id ? (int) $row->vehicle_type_id : null,
                'vehicleTypeName' => $row->vehicle_type_name,

                'ownership' => $row->ownership,
                'fuelType' => $row->fuel_type,

                'capacity' => $row->capacity,
                'capacityUnit' => $row->capacity_unit,

                'currentOdometer' => $row->current_odometer,
                'status' => $row->status,

                'documents' => [
                    'total' => (int) ($row->total_documents ?? 0),
                    'expired' => (int) ($row->expired_documents ?? 0),
                    'expiring' => (int) ($row->expiring_documents ?? 0),
                ],
            ];
        })
        ->values()
        ->toArray();
}

private function inventoryStockSummary(array $filters, string $start, string $end): array
{
    $q = DB::table('view_feed_stocks_details')
        ->whereBetween('trDate', [
            Carbon::parse($start)->toDateString(),
            Carbon::parse($end)->toDateString(),
        ]);

    if (!empty($filters['sectorId'])) {
        $q->where('sectorId', $filters['sectorId']);
    }

    $row = (clone $q)
        ->selectRaw('
            COUNT(*) AS total_rows,
            COALESCE(SUM("closing"), 0) AS total_stock,
            COALESCE(SUM("receiveQty"), 0) AS receive_qty,
            COALESCE(SUM("issueQty"), 0) AS issue_qty,
            COALESCE(SUM("lockQty"), 0) AS lock_qty,
            COALESCE(SUM("closing" * COALESCE("unitCost", 0)), 0) AS stock_value,

            SUM(
                CASE
                    WHEN COALESCE("closing", 0) > 0
                    AND COALESCE("closing", 0) <= COALESCE("lockQty", 0)
                    THEN 1 ELSE 0
                END
            ) AS low_stock_items,

            SUM(
                CASE
                    WHEN COALESCE("closing", 0) <= 0
                    THEN 1 ELSE 0
                END
            ) AS out_of_stock_items
        ')
        ->first();

    $table = (clone $q)
        ->selectRaw('
            "sectorId" AS sector_id,
            MAX("sectorname") AS sector_name,
            "productId" AS product_id,
            MAX("productname") AS product_name,
            COALESCE(SUM("closing"), 0) AS closing,
            COALESCE(SUM("receiveQty"), 0) AS receive_qty,
            COALESCE(SUM("issueQty"), 0) AS issue_qty,
            COALESCE(SUM("closing" * COALESCE("unitCost", 0)), 0) AS stock_value
        ')
        ->groupBy('sectorId', 'productId')
        ->orderByDesc('stock_value')
        ->limit(20)
        ->get()
        ->map(function ($item) {
            return [
                'sectorId' => $item->sector_id,
                'sectorName' => $item->sector_name,
                'productId' => $item->product_id,
                'productName' => $item->product_name,
                'closing' => round((float) $item->closing, 2),
                'receiveQty' => round((float) $item->receive_qty, 2),
                'issueQty' => round((float) $item->issue_qty, 2),
                'stockValue' => round((float) $item->stock_value, 2),
            ];
        })
        ->values()
        ->toArray();

    return [
        'cards' => [
            [
                'key' => 'totalStock',
                'label' => 'Total Stock',
                'value' => round((float) ($row->total_stock ?? 0), 2),
            ],
            [
                'key' => 'stockLow',
                'label' => 'Stock Low',
                'value' => (int) ($row->low_stock_items ?? 0),
            ],
            [
                'key' => 'receiveQty',
                'label' => 'Receive Qty',
                'value' => round((float) ($row->receive_qty ?? 0), 2),
            ],
            [
                'key' => 'issueQty',
                'label' => 'Issue Qty',
                'value' => round((float) ($row->issue_qty ?? 0), 2),
            ],
            [
                'key' => 'outOfStock',
                'label' => 'Out of Stock',
                'value' => (int) ($row->out_of_stock_items ?? 0),
            ],
            [
                'key' => 'stockValue',
                'label' => 'Stock Value',
                'value' => round((float) ($row->stock_value ?? 0), 2),
            ],
        ],

        'totals' => [
            'totalRows' => (int) ($row->total_rows ?? 0),
            'totalStock' => round((float) ($row->total_stock ?? 0), 2),
            'receiveQty' => round((float) ($row->receive_qty ?? 0), 2),
            'issueQty' => round((float) ($row->issue_qty ?? 0), 2),
            'lockQty' => round((float) ($row->lock_qty ?? 0), 2),
            'stockValue' => round((float) ($row->stock_value ?? 0), 2),
        ],

        'table' => $table,
    ];
}
    private function vehicleStatusWise(Collection $data): array
    {
        return $data
            ->groupBy(fn ($row) => $row['status'] ?: 'Unknown')
            ->map(fn ($rows, $status) => [
                'status' => $status,
                'count' => $rows->count(),
            ])
            ->values()
            ->toArray();
    }

    private function decodeJsonArray($value): array
    {
        if (empty($value)) {
            return [];
        }

        if (is_array($value)) {
            return $value;
        }

        $decoded = json_decode((string) $value, true);

        return is_array($decoded) ? $decoded : [];
    }
    //
    private function statusExpr(string $column): string
{
    return "REPLACE(REPLACE(LOWER(COALESCE({$column}::text, '')), ' ', '_'), '-', '_')";
}

private function whereStatusIn($query, string $statusExpr, array $statuses)
{
    $placeholders = implode(',', array_fill(0, count($statuses), '?'));

    return $query->whereRaw("{$statusExpr} IN ({$placeholders})", $statuses);
}

private function deliveredTripStatuses(): array
{
    return ['delivered', 'complete', 'completed'];
}

private function completedMaintenanceStatuses(): array
{
    return ['completed', 'complete'];
}

private function validFuelStatuses(): array
{
    return ['valid'];
}

private function approvedFuelStatuses(): array
{
    return ['approved'];
}
    //
}