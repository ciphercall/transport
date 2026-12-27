<?php

namespace App\Services\Transport;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TransportDashboardReportService
{
    public function report(array $filters): array
    {
        [$start, $end] = $this->dateRange($filters);

        return [
            'filters' => [
                'startDate' => Carbon::parse($start)->toDateString(),
                'endDate'   => Carbon::parse($end)->toDateString(),
                'companyId' => $filters['companyId'] ?? null,
                'sectorId'  => $filters['sectorId'] ?? null,
            ],

            'trips' => [
                'cards' => $this->tripCards($filters, $start, $end),
                'financialSummary' => $this->financialSummary($filters, $start, $end),
            ],

            // vehicleInfo removed

            'vehicleTripFinancialSummary' => $this->vehicleTripFinancialSummary($filters, $start, $end),

            'topCustomers' => $this->topCustomers($filters, $start, $end, 20),

            'maintenance' => $this->maintenanceSummary($filters, $start, $end),

            'fuels' => $this->fuelSummary($filters, $start, $end),

            'inventoryStock' => $this->stockSummary($filters, $start, $end),
        ];
    }

    private function dateRange(array $filters): array
    {
        $start = !empty($filters['startDate'])
            ? Carbon::parse($filters['startDate'])->startOfDay()
            : now()->subDays(6)->startOfDay();

        $end = !empty($filters['endDate'])
            ? Carbon::parse($filters['endDate'])->endOfDay()
            : now()->endOfDay();

        return [
            $start->toDateTimeString(),
            $end->toDateTimeString(),
        ];
    }

    private function tripBase(array $filters, string $start, string $end)
    {
        $q = DB::table('view_trips as vt')
            ->leftJoin('sales_employees_flat as d_id', 'd_id.id', '=', 'vt.driverId')
            ->leftJoin('sales_employees_flat as d_emp', function ($join) {
                $join->whereRaw('d_emp."employeeId"::text = vt."driverId"::text');
            })
            ->selectRaw('
                vt."id"::bigint AS id,
                CONCAT(\'TP-\', LPAD(vt."id"::text, 4, \'0\')) AS trip_code,

                MAX(vt."companyId") AS company_id,
                MAX(vt."status") AS status,

                MAX(vt."voucherNumber") AS voucher_number,
                MAX(vt."challanNumber") AS challan_number,
                MAX(vt."tripTitle") AS trip_title,

                MAX(vt."customerId") AS customer_id,
                MAX(vt."customerName") AS customer_name,

                MAX(vt."vehicleId") AS vehicle_id,
                MAX(vt."tVehicleNo") AS vehicle_no,
                MAX(vt."vehicleNumber") AS outside_vehicle_no,

                MAX(vt."driverId") AS driver_id,

                COALESCE(
                    MAX(vt."driverName"),
                    MAX(d_id."employeeName"),
                    MAX(d_emp."employeeName")
                ) AS driver_name,

                COALESCE(MAX(vt."totalSupplierBill"), 0) AS supplier_bill,
                COALESCE(MAX(vt."totalCustomerBill"), 0) AS customer_bill,
                COALESCE(MAX(vt."tripSuspensAmount"), 0) AS driver_bill,

                COALESCE(SUM(COALESCE(vt."fuelQty", 0)), 0) AS outside_fuel_qty,
                COALESCE(SUM(COALESCE(vt."fuelTotalAmount", 0)), 0) AS trip_fuel_cost,

                MIN(vt."startDateTime") AS start_date_time,
                MAX(vt."unloadDateTime") AS unload_date_time
            ')
            ->whereBetween(DB::raw('vt."startDateTime"'), [$start, $end])
            ->groupByRaw('vt."id"');

        if (!empty($filters['companyId'])) {
            $q->whereRaw('vt."companyId" = ?', [$filters['companyId']]);
        }

        return DB::query()->fromSub($q, 'trips');
    }

    private function deliveredTripBase(array $filters, string $start, string $end)
{
    $q = $this->tripBase($filters, $start, $end);

    $this->applyStatusFilter(
        $q,
        $this->tripStatusExpr('status'),
        $this->statusAliases('delivered')
    );

    return $q;
}
    private function tripCards(array $filters, string $start, string $end): array
    {
        /*
        |--------------------------------------------------------------------------
        | Trip Status Logic
        |--------------------------------------------------------------------------
        | DB status examples:
        | draft, booked, inTransit, delivered, cancelled, archived, settled
        |
        | Normalize:
        | inTransit  -> intransit
        | In Transit -> in_transit
        |--------------------------------------------------------------------------
        */

        $statusExpr = "REPLACE(REPLACE(LOWER(COALESCE(status, '')), ' ', '_'), '-', '_')";

        $row = $this->tripBase($filters, $start, $end)
            ->selectRaw("
                COUNT(*) AS total_trips,

                SUM(CASE
                    WHEN {$statusExpr} IN ('draft')
                    THEN 1 ELSE 0
                END) AS draft,

                SUM(CASE
                    WHEN {$statusExpr} IN ('booked', 'booking')
                    THEN 1 ELSE 0
                END) AS booked,

                SUM(CASE
                    WHEN {$statusExpr} IN ('intransit', 'in_transit', 'transit', 'running', 'on_the_way')
                    THEN 1 ELSE 0
                END) AS in_transit,

                SUM(CASE
                    WHEN {$statusExpr} IN ('delivered', 'complete', 'completed')
                    THEN 1 ELSE 0
                END) AS delivered,

                SUM(CASE
                    WHEN {$statusExpr} IN ('cancelled', 'canceled')
                    THEN 1 ELSE 0
                END) AS cancelled,

                SUM(CASE
                    WHEN {$statusExpr} IN ('archived')
                    THEN 1 ELSE 0
                END) AS archived,

                SUM(CASE
                    WHEN {$statusExpr} IN ('settled')
                    THEN 1 ELSE 0
                END) AS settled
            ")
            ->first();

        return [
            [
                'key' => 'totalTrips',
                'label' => 'Total Trips',
                'value' => (int) ($row->total_trips ?? 0),
            ],
            [
                'key' => 'draft',
                'label' => 'Draft',
                'value' => (int) ($row->draft ?? 0),
            ],
            [
                'key' => 'booked',
                'label' => 'Booked',
                'value' => (int) ($row->booked ?? 0),
            ],
            [
                'key' => 'inTransit',
                'label' => 'In Transit',
                'value' => (int) ($row->in_transit ?? 0),
            ],
            [
                'key' => 'delivered',
                'label' => 'Delivered',
                'value' => (int) ($row->delivered ?? 0),
            ],
            [
                'key' => 'cancelled',
                'label' => 'Cancelled',
                'value' => (int) ($row->cancelled ?? 0),
            ],
            [
                'key' => 'archived',
                'label' => 'Archived',
                'value' => (int) ($row->archived ?? 0),
            ],
            [
                'key' => 'settled',
                'label' => 'Settled',
                'value' => (int) ($row->settled ?? 0),
            ],
        ];
    }

    private function financialSummary(array $filters, string $start, string $end): array
    {
        $statusWise = $this->tripFinancialStatusWise($filters, $start, $end);

        $delivered = $this->tripFinancialByStatus(
            $filters,
            $start,
            $end,
            'delivered',
            'Delivered'
        );

        $supplierBill = (float) ($delivered['supplierBill'] ?? 0);
        $customerBill = (float) ($delivered['customerBill'] ?? 0);
        $driverBill = (float) ($delivered['driverBill'] ?? 0);

        $insideFuelCost = (float) ($delivered['insideFuelCost'] ?? 0);
        $outsideFuelCost = (float) ($delivered['outsideFuelCost'] ?? 0);
        $totalFuelCost = (float) ($delivered['totalFuelCost'] ?? 0);

        $totalIncome = $customerBill;

        $totalExpense = $supplierBill
            + $insideFuelCost
            + $outsideFuelCost
            + $driverBill;

        $netProfitLoss = $totalIncome - $totalExpense;

        $profit = $netProfitLoss > 0 ? $netProfitLoss : 0;
        $loss = $netProfitLoss < 0 ? abs($netProfitLoss) : 0;

        return [
            'supplierBill' => round($supplierBill, 2),
            'customerBill' => round($customerBill, 2),

            'insideFuelCost' => round($insideFuelCost, 2),
            'outsideFuelCost' => round($outsideFuelCost, 2),
            'totalFuelCost' => round($totalFuelCost, 2),

            'tripFuelCost' => round($outsideFuelCost, 2),
            'fuelIssueCost' => round($insideFuelCost, 2),
            'fuelCost' => round($totalFuelCost, 2),

            'driverBill' => round($driverBill, 2),

            'totalIncome' => round($totalIncome, 2),
            'totalExpense' => round($totalExpense, 2),
            'netProfitLoss' => round($netProfitLoss, 2),

            'balance' => round($netProfitLoss, 2),

            'profit' => round($profit, 2),
            'loss' => round($loss, 2),

            'statusWise' => $statusWise,

            'chart' => [
                [
                    'label' => 'Customer Bill',
                    'value' => round($customerBill, 2),
                ],
                [
                    'label' => 'Supplier Bill',
                    'value' => round($supplierBill, 2),
                ],
                [
                    'label' => 'Inside Fuel Cost',
                    'value' => round($insideFuelCost, 2),
                ],
                [
                    'label' => 'Outside Fuel Cost',
                    'value' => round($outsideFuelCost, 2),
                ],
                [
                    'label' => 'Total Fuel Cost',
                    'value' => round($totalFuelCost, 2),
                ],
                [
                    'label' => 'Driver Bill',
                    'value' => round($driverBill, 2),
                ],
                [
                    'label' => 'Expense',
                    'value' => round($totalExpense, 2),
                ],
                [
                    'label' => 'Profit',
                    'value' => round($profit, 2),
                ],
                [
                    'label' => 'Loss',
                    'value' => round($loss, 2),
                ],
            ],
        ];
    }

    private function vehicleInfo(array $filters, string $start, string $end): array
    {
        $q = DB::table('view_t_vehicles')
            ->selectRaw('
                "id"::bigint AS id,
                MAX("status") AS status,
                MIN("created_at") AS created_at
            ')
            ->whereBetween('created_at', [$start, $end])
            ->groupBy('id');

        if (!empty($filters['companyId'])) {
            $q->where('companyId', $filters['companyId']);
        }

        $statusExpr = "REPLACE(REPLACE(LOWER(COALESCE(status, '')), ' ', '_'), '-', '_')";

        $row = DB::query()
            ->fromSub($q, 'vehicles')
            ->selectRaw("
                COUNT(*) AS total_vehicle,

                SUM(CASE
                    WHEN {$statusExpr} IN ('active', 'approved')
                    THEN 1 ELSE 0
                END) AS active_vehicle,

                SUM(CASE
                    WHEN {$statusExpr} IN ('inactive', 'declined', 'cancelled', 'canceled')
                    THEN 1 ELSE 0
                END) AS inactive_vehicle
            ")
            ->first();

        return [
            'totalVehicle' => (int) ($row->total_vehicle ?? 0),
            'activeVehicle' => (int) ($row->active_vehicle ?? 0),
            'inactiveVehicle' => (int) ($row->inactive_vehicle ?? 0),
        ];
    }

    private function vehicleTripFinancialSummary(array $filters, string $start, string $end): array
    {
        $trip = $this->deliveredTripBase($filters, $start, $end)
            ->selectRaw('
                COALESCE(SUM(customer_bill), 0) AS trip_bill,
                COALESCE(SUM(supplier_bill), 0) AS project_expense,
                COALESCE(SUM(supplier_bill + trip_fuel_cost + driver_bill), 0) AS trip_cost,
                COALESCE(SUM(trip_fuel_cost), 0) AS trip_fuel_cost,
                COALESCE(SUM(driver_bill), 0) AS driver_bill
            ')
            ->first();

            $fuel = $this->fuelBase($filters, $start, $end)
            ->selectRaw('COALESCE(SUM(f."totalCost"), 0) AS fuel_cost')
            ->first();

        $tripBill       = (float) ($trip->trip_bill ?? 0);
        $projectExpense = (float) ($trip->project_expense ?? 0);
        $tripCost       = (float) ($trip->trip_cost ?? 0);
        $fuelCost       = (float) ($trip->trip_fuel_cost ?? 0) + (float) ($fuel->fuel_cost ?? 0);
        $driverBill     = (float) ($trip->driver_bill ?? 0);

        // Maintenance Cost removed from calculation
        $balance = $tripBill - ($projectExpense + $fuelCost + $driverBill);

        return [
            'chart' => [
                [
                    'label' => 'Trip Bill',
                    'value' => round($tripBill, 2),
                ],
                [
                    'label' => 'Project Expense',
                    'value' => round($projectExpense, 2),
                ],
                [
                    'label' => 'Trip Cost',
                    'value' => round($tripCost, 2),
                ],
                [
                    'label' => 'Fuel Cost',
                    'value' => round($fuelCost, 2),
                ],
                [
                    'label' => 'Driver Bill',
                    'value' => round($driverBill, 2),
                ],
                [
                    'label' => 'Balance',
                    'value' => round($balance, 2),
                ],
            ],

            'table' => $this->vehicleTripFinancialTable($filters, $start, $end),
        ];
    }
private function vehicleTripFinancialTable(array $filters, string $start, string $end): array
{
    return $this->deliveredTripBase($filters, $start, $end)
            ->selectRaw('
            COALESCE(vehicle_no, outside_vehicle_no, \'N/A\') AS vehicle,

            COALESCE(driver_name, \'No Driver\') AS driver,

            STRING_AGG(
                DISTINCT trip_code,
                \' | \'
            ) AS trip_code,

            STRING_AGG(
                DISTINCT NULLIF(
                    CONCAT_WS(
                        \' - \',
                        NULLIF(trip_code, \'\'),
                        NULLIF(trip_title, \'\')
                    ),
                    \'\'
                ),
                \' | \'
            ) AS trip_title,

            COUNT(*) AS trips,

            COALESCE(SUM(supplier_bill + trip_fuel_cost + driver_bill), 0) AS cost,

            MAX(status) AS status
        ')
        ->groupBy(
            'vehicle_id',
            'vehicle_no',
            'outside_vehicle_no',
            'driver_id',
            'driver_name'
        )
        ->orderByDesc('cost')
        ->limit(50)
        ->get()
        ->map(function ($row) {
            return [
                'vehicle' => $row->vehicle,
                'driver' => $row->driver,

                // Example: TP-0161
                'tripCode' => $row->trip_code,

                // Example: TP-0161 - Sanabanda Hatchery to Noakhali
                'tripTitle' => $row->trip_title,

                'trips' => (int) $row->trips,
                'cost' => round((float) $row->cost, 2),
                'status' => $row->status,
            ];
        })
        ->values()
        ->toArray();
}


private function topCustomers(array $filters, string $start, string $end, int $limit = 20): array
{
    $base = $this->deliveredTripBase($filters, $start, $end);

    return DB::query()
        ->fromSub($base, 'trips')
        ->selectRaw('
            customer_id,
            COALESCE(customer_name, \'Unknown Customer\') AS customer_name,

            COUNT(*) AS total_trips,

            COALESCE(SUM(customer_bill), 0) AS customer_bill,
            COALESCE(SUM(supplier_bill), 0) AS supplier_bill,
            COALESCE(SUM(driver_bill), 0) AS driver_bill,
            COALESCE(SUM(trip_fuel_cost), 0) AS fuel_cost,

            COALESCE(SUM(supplier_bill + driver_bill + trip_fuel_cost), 0) AS total_expense,

            COALESCE(SUM(customer_bill), 0)
            - COALESCE(SUM(supplier_bill + driver_bill + trip_fuel_cost), 0) AS balance,

            STRING_AGG(DISTINCT trip_code, \' | \') AS trip_codes,

            STRING_AGG(
                DISTINCT NULLIF(
                    CONCAT_WS(
                        \' - \',
                        NULLIF(trip_code, \'\'),
                        NULLIF(trip_title, \'\')
                    ),
                    \'\'
                ),
                \' | \'
            ) AS trip_titles
        ')
        ->where(function ($q) {
            $q->whereNotNull('customer_id')
                ->orWhereNotNull('customer_name');
        })
        ->groupBy('customer_id', 'customer_name')
        // ->orderByDesc('customer_bill')
        ->orderByDesc('total_trips')
        ->limit($limit)
        ->get()
        ->map(function ($row) {
            $income = (float) ($row->customer_bill ?? 0);
            $expense = (float) ($row->total_expense ?? 0);
            $net = $income - $expense;

            return [
                'customerId' => $row->customer_id ? (int) $row->customer_id : null,
                'customerName' => $row->customer_name,

                'totalTrips' => (int) ($row->total_trips ?? 0),

                'customerBill' => round($income, 2),
                'supplierBill' => round((float) ($row->supplier_bill ?? 0), 2),
                'driverBill' => round((float) ($row->driver_bill ?? 0), 2),
                'fuelCost' => round((float) ($row->fuel_cost ?? 0), 2),
                'totalExpense' => round($expense, 2),

                'balance' => round($net, 2),
                'profit' => round($net > 0 ? $net : 0, 2),
                'loss' => round($net < 0 ? abs($net) : 0, 2),

                'tripCodes' => $row->trip_codes,
                'tripTitles' => $row->trip_titles,
            ];
        })
        ->values()
        ->toArray();
}

    private function maintenanceBase(array $filters, string $start, string $end)
    {
        $q = DB::table('view_t_maintenance')
            ->selectRaw('
                "jobId"::bigint AS job_id,
                MAX("vehicle_id") AS vehicle_id,
                MAX("vehicleNo") AS vehicle_no,
                MAX("job_date") AS job_date,
                MAX("status") AS status,

                COALESCE(MAX("labor_cost"), 0) AS labor_cost,
                COALESCE(MAX("parts_cost"), 0) AS parts_cost,
                COALESCE(MAX("other_cost"), 0) AS other_cost,
                COALESCE(MAX("grand_total"), 0) AS grand_total
            ')
            ->whereBetween('job_date', [
                Carbon::parse($start)->toDateString(),
                Carbon::parse($end)->toDateString(),
            ])
            ->groupBy('jobId');

        if (!empty($filters['sectorId'])) {
            $q->where('sector_id', $filters['sectorId']);
        }

        return DB::query()->fromSub($q, 'maintenance_jobs');
    }
    private function maintenanceSummary(array $filters, string $start, string $end): array
    {
        $statusExpr = "REPLACE(REPLACE(LOWER(COALESCE(status, '')), ' ', '_'), '-', '_')";

        $row = $this->maintenanceBase($filters, $start, $end)
            ->selectRaw("
                COUNT(*) AS total_jobs,

                SUM(CASE
                    WHEN {$statusExpr} IN ('complete', 'completed', 'approved')
                    THEN 1 ELSE 0
                END) AS completed,

                SUM(CASE
                    WHEN {$statusExpr} IN ('open', 'pending')
                    THEN 1 ELSE 0
                END) AS open_jobs,

                SUM(CASE
                    WHEN {$statusExpr} IN ('in_progress', 'processing', 'running')
                    THEN 1 ELSE 0
                END) AS in_progress,

                SUM(CASE
                    WHEN {$statusExpr} IN ('billed', 'bill', 'bild')
                    THEN 1 ELSE 0
                END) AS billed
            ")
            ->first();

        return [
            'cards' => [
                [
                    'key' => 'complete',
                    'label' => 'Complete',
                    'value' => (int) ($row->completed ?? 0),
                ],
                [
                    'key' => 'open',
                    'label' => 'Open',
                    'value' => (int) ($row->open_jobs ?? 0),
                ],
                [
                    'key' => 'inProgress',
                    'label' => 'In Progress',
                    'value' => (int) ($row->in_progress ?? 0),
                ],
                [
                    'key' => 'billed',
                    'label' => 'Billed',
                    'value' => (int) ($row->billed ?? 0),
                ],
            ],

            'totals' => [
                'totalJobs' => (int) ($row->total_jobs ?? 0),

            ],
        ];
    }

    private function fuelBase(array $filters, string $start, string $end)
    {
        $q = DB::table('view_t_fuels as f')
            ->join('t_trips as t', function ($join) {
                $join->whereRaw('t."id" = f."tripId"');
            })
            ->whereRaw('t."deleted_at" IS NULL')
            ->whereBetween(DB::raw('t."startDateTime"'), [$start, $end]);

        if (!empty($filters['companyId'])) {
            $q->whereRaw('t."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['sectorId'])) {
            $q->whereRaw('f."stationId" = ?', [$filters['sectorId']]);
        }

        // Inside fuel only valid
        $this->applyStatusFilter(
            $q,
            $this->tripStatusExpr('f."status"'),
            ['valid']
        );

        // Only delivered trip linked fuel
        $this->applyStatusFilter(
            $q,
            $this->tripStatusExpr('t."status"'),
            $this->statusAliases('delivered')
        );

        return $q;
    }

    //
    private function fuelByTripStatus(array $filters, string $start, string $end, string $key, string $label): array
    {
        $statuses = $this->statusAliases($key);

        // Inside fuel = view_t_fuels valid status + linked trip status
        $inside = $this->fuelIssueByTripStatuses($filters, $start, $end, $statuses)
            ->selectRaw('
                COUNT(*) AS total_issue,
                COALESCE(SUM(f."quantity"), 0) AS inside_use,
                COALESCE(SUM(f."totalCost"), 0) AS inside_cost
            ')
            ->first();

        // Outside fuel = trip_fuel_details data from view_trips
        $outsideQuery = $this->tripBase($filters, $start, $end);

        $this->applyStatusFilter(
            $outsideQuery,
            $this->tripStatusExpr('status'),
            $statuses
        );

        $outside = $outsideQuery
            ->selectRaw('
                COUNT(*) AS total_trips,
                COALESCE(SUM(outside_fuel_qty), 0) AS outside_use,
                COALESCE(SUM(trip_fuel_cost), 0) AS outside_cost
            ')
            ->first();

        $insideUse = (float) ($inside->inside_use ?? 0);
        $insideCost = (float) ($inside->inside_cost ?? 0);

        $outsideUse = (float) ($outside->outside_use ?? 0);
        $outsideCost = (float) ($outside->outside_cost ?? 0);

        $totalUse = $insideUse + $outsideUse;
        $totalCost = $insideCost + $outsideCost;

        return [
            'key' => $key,
            'label' => $label,

            'totalTrips' => (int) ($outside->total_trips ?? 0),
            'totalIssue' => (int) ($inside->total_issue ?? 0),

            'totalUse' => round($totalUse, 2),
            'totalCost' => round($totalCost, 2),

            'insideUse' => round($insideUse, 2),
            'insideCost' => round($insideCost, 2),

            'outUse' => round($outsideUse, 2),
            'outCost' => round($outsideCost, 2),
        ];
    }

private function fuelStatusWise(array $filters, string $start, string $end): array
{
    return [
        $this->fuelByTripStatus($filters, $start, $end, 'draft', 'Draft'),
        $this->fuelByTripStatus($filters, $start, $end, 'inTransit', 'In Transit'),
        $this->fuelByTripStatus($filters, $start, $end, 'delivered', 'Delivered'),
    ];
}
    //
    private function fuelSummary(array $filters, string $start, string $end): array
    {
        $statusWise = $this->fuelStatusWise($filters, $start, $end);

        $delivered = collect($statusWise)->firstWhere('key', 'delivered') ?? [
            'totalIssue' => 0,
            'totalUse' => 0,
            'totalCost' => 0,
            'insideUse' => 0,
            'insideCost' => 0,
            'outUse' => 0,
            'outCost' => 0,
        ];

        $fuelStock = $this->fuelStockFromInventory($filters, $start, $end);

        return [
            // Cards only delivered trip status data
            'cards' => [
                [
                    'key' => 'totalIssue',
                    'label' => 'Fuel Issue',
                    'value' => (int) ($delivered['totalIssue'] ?? 0),
                ],
                [
                    'key' => 'totalUse',
                    'label' => 'Fuel Use',
                    'value' => round((float) ($delivered['totalUse'] ?? 0), 2),
                ],

                // New cards added only
                [
                    'key' => 'insideFuelQty',
                    'label' => 'Inside Fuel Qty',
                    'value' => round((float) ($delivered['insideUse'] ?? 0), 2),
                ],
                [
                    'key' => 'insideFuelCost',
                    'label' => 'Inside Fuel Cost',
                    'value' => round((float) ($delivered['insideCost'] ?? 0), 2),
                ],
                [
                    'key' => 'outsideFuelQty',
                    'label' => 'Outside Fuel Qty',
                    'value' => round((float) ($delivered['outUse'] ?? 0), 2),
                ],
                [
                    'key' => 'outsideFuelCost',
                    'label' => 'Outside Fuel Cost',
                    'value' => round((float) ($delivered['outCost'] ?? 0), 2),
                ],
                [
                    'key' => 'totalFuelQty',
                    'label' => 'Total Fuel Qty',
                    'value' => round((float) ($delivered['totalUse'] ?? 0), 2),
                ],

                [
                    'key' => 'totalCost',
                    'label' => 'Total Fuel Cost',
                    'value' => round((float) ($delivered['totalCost'] ?? 0), 2),
                ],
                [
                    'key' => 'totalStock',
                    'label' => 'Fuel Stock',
                    'value' => round((float) $fuelStock, 2),
                ],
            ],

            // Baki old code same
            'totals' => [
                'totalIssue' => (int) ($delivered['totalIssue'] ?? 0),
                'totalStock' => round((float) $fuelStock, 2),
            ],

            // Draft/InTransit/Delivered fuel data
            'statusWise' => $statusWise,
        ];
    }

    private function fuelStockFromInventory(array $filters, string $start, string $end): float
    {
        $q = DB::table('view_feed_stocks_details')
            ->whereBetween('trDate', [
                Carbon::parse($start)->toDateString(),
                Carbon::parse($end)->toDateString(),
            ])
            ->where(function ($qq) {
                $qq->whereRaw('LOWER(COALESCE("subcategoryname", \'\')) LIKE ?', ['%fuel%'])
                    ->orWhereRaw('LOWER(COALESCE("categoryname", \'\')) LIKE ?', ['%fuel%'])
                    ->orWhereRaw('LOWER(COALESCE("productname", \'\')) LIKE ?', ['%diesel%'])
                    ->orWhereRaw('LOWER(COALESCE("productname", \'\')) LIKE ?', ['%petrol%'])
                    ->orWhereRaw('LOWER(COALESCE("productname", \'\')) LIKE ?', ['%octane%']);
            });

        if (!empty($filters['sectorId'])) {
            $q->where('sectorId', $filters['sectorId']);
        }

        return (float) $q->sum('closing');
    }

    //
    private function tripStatusExpr(string $column = 'status'): string
{
    return "REPLACE(REPLACE(LOWER(COALESCE({$column}, '')), ' ', '_'), '-', '_')";
}

private function statusAliases(string $status): array
{
    return match ($status) {
        'draft' => ['draft'],

        'inTransit' => [
            'intransit',
            'in_transit',
            'transit',
            'running',
            'on_the_way',
        ],

        'delivered' => [
            'delivered',
            'complete',
            'completed',
        ],

        default => [$status],
    };
}

private function applyStatusFilter($query, string $statusExpr, array $statuses)
{
    $placeholders = implode(',', array_fill(0, count($statuses), '?'));

    return $query->whereRaw("{$statusExpr} IN ({$placeholders})", $statuses);
}

private function emptyTripFinancialRow(string $key, string $label): array
{
    return [
        'key' => $key,
        'label' => $label,
        'trips' => 0,

        'supplierBill' => 0,
        'customerBill' => 0,
        'driverBill' => 0,

        'insideFuelCost' => 0,
        'outsideFuelCost' => 0,
        'totalFuelCost' => 0,

        'totalIncome' => 0,
        'totalExpense' => 0,
        'netProfitLoss' => 0,
        'profit' => 0,
        'loss' => 0,
    ];
}

private function tripFinancialByStatus(array $filters, string $start, string $end, string $key, string $label): array
{
    $statuses = $this->statusAliases($key);

    $tripQuery = $this->tripBase($filters, $start, $end);

    $this->applyStatusFilter(
        $tripQuery,
        $this->tripStatusExpr('status'),
        $statuses
    );

    $trip = $tripQuery
        ->selectRaw('
            COUNT(*) AS total_trips,
            COALESCE(SUM(supplier_bill), 0) AS supplier_bill,
            COALESCE(SUM(customer_bill), 0) AS customer_bill,
            COALESCE(SUM(driver_bill), 0) AS driver_bill,
            COALESCE(SUM(trip_fuel_cost), 0) AS outside_fuel_cost
        ')
        ->first();

    $inside = $this->fuelIssueByTripStatuses($filters, $start, $end, $statuses)
        ->selectRaw('
            COALESCE(SUM(f."totalCost"), 0) AS inside_fuel_cost
        ')
        ->first();

    $supplierBill = (float) ($trip->supplier_bill ?? 0);
    $customerBill = (float) ($trip->customer_bill ?? 0);
    $driverBill = (float) ($trip->driver_bill ?? 0);

    $insideFuelCost = (float) ($inside->inside_fuel_cost ?? 0);
    $outsideFuelCost = (float) ($trip->outside_fuel_cost ?? 0);
    $totalFuelCost = $insideFuelCost + $outsideFuelCost;

    $totalIncome = $customerBill;

    $totalExpense = $supplierBill
        + $driverBill
        + $insideFuelCost
        + $outsideFuelCost;

    $netProfitLoss = $totalIncome - $totalExpense;

    return [
        'key' => $key,
        'label' => $label,
        'trips' => (int) ($trip->total_trips ?? 0),

        'supplierBill' => round($supplierBill, 2),
        'customerBill' => round($customerBill, 2),
        'driverBill' => round($driverBill, 2),

        'insideFuelCost' => round($insideFuelCost, 2),
        'outsideFuelCost' => round($outsideFuelCost, 2),
        'totalFuelCost' => round($totalFuelCost, 2),

        'totalIncome' => round($totalIncome, 2),
        'totalExpense' => round($totalExpense, 2),
        'netProfitLoss' => round($netProfitLoss, 2),
        'profit' => round($netProfitLoss > 0 ? $netProfitLoss : 0, 2),
        'loss' => round($netProfitLoss < 0 ? abs($netProfitLoss) : 0, 2),
    ];
}

private function tripFinancialStatusWise(array $filters, string $start, string $end): array
{
    return [
        $this->tripFinancialByStatus($filters, $start, $end, 'draft', 'Draft'),
        $this->tripFinancialByStatus($filters, $start, $end, 'inTransit', 'In Transit'),
        // $this->tripFinancialByStatus($filters, $start, $end, 'delivered', 'Delivered'),
    ];
}

private function fuelIssueByTripStatuses(array $filters, string $start, string $end, array $statuses)
{
    $q = DB::table('view_t_fuels as f')
        ->join('t_trips as t', function ($join) {
            $join->whereRaw('t."id" = f."tripId"');
        })
        ->whereRaw('t."deleted_at" IS NULL')
        ->whereBetween(DB::raw('t."startDateTime"'), [$start, $end]);

    if (!empty($filters['companyId'])) {
        $q->whereRaw('t."companyId" = ?', [$filters['companyId']]);
    }

    if (!empty($filters['sectorId'])) {
        $q->whereRaw('f."stationId" = ?', [$filters['sectorId']]);
    }

    // Inside fuel only valid
    $this->applyStatusFilter(
        $q,
        $this->tripStatusExpr('f."status"'),
        ['valid']
    );

    // Trip status wise: draft / inTransit / delivered
    $this->applyStatusFilter(
        $q,
        $this->tripStatusExpr('t."status"'),
        $statuses
    );

    return $q;
}
    //

    private function stockSummary(array $filters, string $start, string $end): array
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
            ->orderByDesc('closing')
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
}
