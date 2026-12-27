<?php

namespace App\Services\Transport;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TripExpenseBillReportService
{
    public function report(array $filters): array
    {
        $rows = $this->getExpenseRows($filters)
            ->map(fn ($row) => $this->formatRow($row))
            ->sortByDesc(fn ($row) => ($row['expenseDate'] ?? '0000-00-00') . '-' . str_pad((string) ($row['expenseId'] ?? 0), 10, '0', STR_PAD_LEFT))
            ->values();

        // draft / inTransit count vehicle ids
        $vehicleIds = $rows
            ->pluck('vehicleId')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $vehicleTripStatusCounts = $this->getVehicleTripStatusCounts($filters, $vehicleIds);

        $draftCount = (int) $vehicleTripStatusCounts->sum('draft');
        $inTransitCount = (int) $vehicleTripStatusCounts->sum('inTransit');

        return [
            'success' => true,
            'message' => 'Delivered/settled trip expense bill report loaded successfully.',

            'summary' => array_merge($this->summary($rows), [
                // direct count
                'draft' => $draftCount,
                'inTransit' => $inTransitCount,
            ]),

            // vehicleSummary remove
            'expenseSummary' => $this->expenseSummary($rows),

            'meta' => [
                'totalRows' => $rows->count(),
                'pagination' => false,
            ],
        ];
    }

    private function getExpenseRows(array $filters): Collection
    {
        if (!Schema::hasTable('trip_expenses')) {
            return collect();
        }

        $query = DB::table('trip_expenses as e')
            ->leftJoin(DB::raw($this->tripBaseSql() . ' as vt'), 'vt.id', '=', 'e.trip_id')
            ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', 'e.driver_id')
            ->leftJoin('sales_employees_flat as emp_eid', 'emp_eid.employeeId', '=', 'e.driver_id')
            ->leftJoin('t_vehicles as veh', 'veh.id', '=', 'e.vehicle_id')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 'e.expense_head_id')
            ->leftJoin('account_ledger_name as payhead', function ($join) {
                $join->on('payhead.id', '=', DB::raw('e."paymentHead_id"'));
            })
            ->whereRaw("LOWER(COALESCE(e.status, '')) IN ('authorized', 'approved', 'settled')");

        $this->applyCommonFilters($query, 'e', 'date', $filters);

        return $query
            ->selectRaw('e.id as "expenseId"')
            ->selectRaw('e.trip_id as "tripId"')
            ->selectRaw('e.expense_head_id as "expenseHeadId"')
            ->selectRaw($this->ledgerNameExpression('head') . ' as "expenseHeadName"')
            ->selectRaw('e.driver_id as "driverId"')
            ->selectRaw('e.vehicle_id as "vehicleId"')
            ->selectRaw('e.date as "expenseDate"')
            ->selectRaw('e.voucher_number as "voucherNo"')
            ->selectRaw('e.amount as "amount"')
            ->selectRaw('e.payment_method as "paymentMethod"')
            ->selectRaw('e."paymentHead_id" as "paymentHeadId"')
            ->selectRaw($this->ledgerNameExpression('payhead') . ' as "paymentHeadName"')
            ->selectRaw('e.note as "note"')
            ->selectRaw('e.status as "expenseStatus"')
            ->selectRaw('e.cr_by as "createdBy"')
            ->selectRaw('e.app_by as "approvedBy"')
            ->selectRaw('e.created_at as "createdAt"')
            ->selectRaw('e.updated_at as "updatedAt"')
            ->selectRaw('e.settlement_id as "settlementId"')
            ->selectRaw('e.settled_at as "settledAt"')
            ->selectRaw($this->tripSelects())
            ->orderByDesc('e.date')
            ->orderByDesc('e.id')
            ->get();
    }

    private function applyCommonFilters($query, string $alias, string $dateColumn, array $filters): void
    {
        $startDate = $filters['startDate'] ?? null;
        $endDate = $filters['endDate'] ?? null;

        if ($startDate && $endDate) {
            $query->whereBetween($alias . '.' . $dateColumn, [$startDate, $endDate]);
        } elseif ($startDate) {
            $query->whereDate($alias . '.' . $dateColumn, '>=', $startDate);
        } elseif ($endDate) {
            $query->whereDate($alias . '.' . $dateColumn, '<=', $endDate);
        }

        $this->whereIds($query, $alias . '.trip_id', $filters['tripIds'] ?? null);
        $this->whereIds($query, $alias . '.expense_head_id', $filters['expenseHeadIds'] ?? null);
        $this->whereIds($query, $alias . '.driver_id', $filters['driverIds'] ?? null);
        $this->whereIds($query, $alias . '.vehicle_id', $filters['vehicleIds'] ?? null);

        $this->whereIds($query, 'vt."companyId"', $filters['companyIds'] ?? null);
        $this->whereIds($query, 'vt."supplierId"', $filters['vendorIds'] ?? null);
        $this->whereIds($query, 'vt."customerId"', $filters['customerIds'] ?? null);

        $tripTypes = $this->normalizeStrings($filters['tripType'] ?? null);

        if (!empty($tripTypes)) {
            $query->whereIn(DB::raw('LOWER(vt."tripType")'), $tripTypes);
        }

        $vehicleArrangement = trim((string) ($filters['vehicleArrangement'] ?? ''));

        if ($vehicleArrangement !== '' && strtolower($vehicleArrangement) !== 'all') {
            $query->whereRaw('LOWER(COALESCE(vt."vehicleArrangement", \'\')) = ?', [
                strtolower($vehicleArrangement),
            ]);
        }

        $search = trim((string) ($filters['search'] ?? ''));

        if ($search !== '') {
            $like = '%' . strtolower($search) . '%';

            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(COALESCE(vt."voucherNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(vt."tripTitle", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(vt."tVehicleNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(vt."vehicleNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(vt."driverName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(emp_id."employeeName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(emp_eid."employeeName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(head."name", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(e.voucher_number, \'\')) LIKE ?', [$like]);
            });
        }
    }

    private function tripBaseSql(): string
    {
        return '
            (
                SELECT DISTINCT ON (t."id")
                    t."id" as id,
                    t."companyId" as "companyId",
                    cp."nameEn" as "companyName",

                    t."tripType" as "tripType",
                    t."voucherNumber" as "voucherNumber",
                    t."challanNumber" as "challanNumber",
                    t."tripTitle" as "tripTitle",
                    t."orderNo" as "orderNo",

                    t."startDateTime" as "startDateTime",
                    t."unloadDateTime" as "unloadDateTime",

                    t."vehicleArrangement" as "vehicleArrangement",
                    t."vehicleId" as "vehicleId",
                    tv."tVehicleNo" as "tVehicleNo",
                    t."outsideVehicleType" as "outsideVehicleType",
                    t."outsideVehicleSize" as "outsideVehicleSize",
                    t."vehicleNumber" as "vehicleNumber",

                    t."driverId" as "tripDriverId",
                    d."employeeName" as "driverName",

                    t."helperId" as "helperId",
                    h."employeeName" as "helperName",

                    t."customerId" as "customerId",
                    t."customerName" as "customerName",

                    t."supplierId" as "supplierId",
                    s."tradeName" as "supplierName",

                    t."goods" as "goods",
                    t."qty" as "qty",
                    u."name" as "unitName",

                    t."status" as "tripStatus"

                FROM t_trips t
                LEFT JOIN companies cp ON cp.id = t."companyId"
                LEFT JOIN t_vehicles tv ON tv.id = t."vehicleId"

                LEFT JOIN sales_employees_flat d
                    ON d.id = t."driverId"
                    OR d."employeeId" = t."driverId"

                LEFT JOIN sales_employees_flat h
                    ON h.id = t."helperId"
                    OR h."employeeId" = t."helperId"

                LEFT JOIN units u ON u.id = t."unitId"
                LEFT JOIN dealers s ON s.id = t."supplierId"

                WHERE t.deleted_at IS NULL
                AND LOWER(COALESCE(t.status, \'\')) IN (\'delivered\', \'settled\')

                ORDER BY t."id"
            )
        ';
    }

    private function tripSelects(): string
    {
        return '
            vt."companyId" as "companyId",
            vt."companyName" as "companyName",

            vt."tripType" as "tripType",
            vt."voucherNumber" as "tripVoucherNo",
            vt."challanNumber" as "challanNumber",
            vt."tripTitle" as "tripTitle",
            vt."orderNo" as "orderNo",
            vt."startDateTime" as "tripStartDateTime",
            vt."unloadDateTime" as "tripUnloadDateTime",
            vt."tripStatus" as "tripStatus",

            vt."vehicleArrangement" as "vehicleArrangement",
            COALESCE(veh."tVehicleNo", vt."tVehicleNo", vt."vehicleNumber") as "vehicleNo",
            vt."outsideVehicleType" as "outsideVehicleType",
            vt."outsideVehicleSize" as "outsideVehicleSize",
            vt."vehicleNumber" as "outsideVehicleNo",

            COALESCE(emp_id."employeeName", emp_eid."employeeName", vt."driverName") as "driverName",
            vt."helperName" as "helperName",

            vt."customerId" as "customerId",
            vt."customerName" as "customerName",

            vt."supplierId" as "supplierId",
            vt."supplierName" as "supplierName",

            vt."goods" as "goods",
            vt."qty" as "tripQty",
            vt."unitName" as "unitName"
        ';
    }

    private function formatRow($row): array
    {
        return [
            'expenseId' => (int) $row->expenseId,
            'expenseHeadId' => $row->expenseHeadId,
            'expenseHeadName' => $row->expenseHeadName,

            'tripId' => $row->tripId,
            'tripCode' => $row->tripId ? 'TP-' . str_pad((string) $row->tripId, 4, '0', STR_PAD_LEFT) : null,
            'tripVoucherNo' => $row->tripVoucherNo,
            'challanNumber' => $row->challanNumber,
            'tripTitle' => $row->tripTitle,
            'tripType' => $row->tripType,
            'tripStatus' => $row->tripStatus,
            'orderNo' => $row->orderNo,
            'tripStartDateTime' => $row->tripStartDateTime,
            'tripUnloadDateTime' => $row->tripUnloadDateTime,

            'companyId' => $row->companyId,
            'companyName' => $row->companyName,

            'driverId' => $row->driverId,
            'driverName' => $row->driverName,
            'helperName' => $row->helperName,

            'vehicleId' => $row->vehicleId,
            'vehicleNo' => $row->vehicleNo,
            'vehicleArrangement' => $row->vehicleArrangement,
            'outsideVehicleType' => $row->outsideVehicleType,
            'outsideVehicleSize' => $row->outsideVehicleSize,
            'outsideVehicleNo' => $row->outsideVehicleNo,

            'customerId' => $row->customerId,
            'customerName' => $row->customerName,

            'supplierId' => $row->supplierId,
            'supplierName' => $row->supplierName,

            'goods' => $row->goods,
            'tripQty' => $this->toFloat($row->tripQty),
            'unitName' => $row->unitName,

            'expenseDate' => $row->expenseDate,
            'voucherNo' => $row->voucherNo,
            'amount' => $this->toFloat($row->amount),
            'paymentMethod' => $row->paymentMethod,
            'paymentHeadId' => $row->paymentHeadId,
            'paymentHeadName' => $row->paymentHeadName,
            'note' => $row->note,
            'status' => $row->expenseStatus,

            'settlementId' => $row->settlementId,
            'settledAt' => $row->settledAt,

            'createdBy' => $row->createdBy,
            'approvedBy' => $row->approvedBy,
            'createdAt' => $row->createdAt,
            'updatedAt' => $row->updatedAt,
        ];
    }

    private function summary(Collection $rows): array
    {
        return [
            'totalRows' => $rows->count(),
            'totalExpenseHeads' => $rows->pluck('expenseHeadId')->filter()->unique()->count(),
            'totalTrips' => $rows->pluck('tripId')->filter()->unique()->count(),
            'totalDrivers' => $rows->pluck('driverId')->filter()->unique()->count(),
            'totalVehicles' => $rows->pluck('vehicleId')->filter()->unique()->count(),
            'totalAmount' => round($rows->sum('amount'), 2),
        ];
    }

    private function expenseSummary(Collection $rows): Collection
    {
        return $rows
            ->groupBy(fn ($row) => $row['expenseHeadId'] ?: 'no_head')
            ->map(function ($items, $expenseHeadId) {
                return [
                    'expenseHeadId' => $expenseHeadId === 'no_head' ? null : $expenseHeadId,
                    'expenseHeadName' => $items->first()['expenseHeadName'] ?? 'N/A',

                    'rowCount' => $items->count(),
                    'tripCount' => $items->pluck('tripId')->filter()->unique()->count(),
                    'driverCount' => $items->pluck('driverId')->filter()->unique()->count(),
                    'vehicleCount' => $items->pluck('vehicleId')->filter()->unique()->count(),

                    'totalAmount' => round($items->sum('amount'), 2),

                    'tripSummary' => $this->tripSummary($items),
                ];
            })
            ->values();
    }

    private function tripSummary(Collection $rows): Collection
    {
        return $rows
            ->groupBy(fn ($row) => $row['tripId'] ?: 'no_trip')
            ->map(function ($items, $tripId) {
                $first = $items->first();

                return [
                    'tripId' => $tripId === 'no_trip' ? null : $tripId,
                    'tripCode' => $first['tripCode'] ?? null,
                    'tripVoucherNo' => $first['tripVoucherNo'] ?? null,
                    'tripTitle' => $first['tripTitle'] ?? null,
                    'tripType' => $first['tripType'] ?? null,
                    'tripStatus' => $first['tripStatus'] ?? null,

                    'companyId' => $first['companyId'] ?? null,
                    'companyName' => $first['companyName'] ?? null,

                    'driverId' => $first['driverId'] ?? null,
                    'driverName' => $first['driverName'] ?? null,
                    'helperName' => $first['helperName'] ?? null,

                    'vehicleId' => $first['vehicleId'] ?? null,
                    'vehicleNo' => $first['vehicleNo'] ?? null,
                    'vehicleArrangement' => $first['vehicleArrangement'] ?? null,

                    'customerId' => $first['customerId'] ?? null,
                    'customerName' => $first['customerName'] ?? null,

                    'supplierId' => $first['supplierId'] ?? null,
                    'supplierName' => $first['supplierName'] ?? null,

                    'rowCount' => $items->count(),
                    'totalAmount' => round($items->sum('amount'), 2),

                    'data' => $items->values(),
                ];
            })
            ->values();
    }

    private function getVehicleTripStatusCounts(array $filters, array $vehicleIds): Collection
{
    if (empty($vehicleIds) || !Schema::hasTable('t_trips')) {
        return collect();
    }

    $query = DB::table('t_trips as t')
        ->leftJoin('t_vehicles as veh_status', 'veh_status.id', '=', DB::raw('t."vehicleId"'))
        ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', DB::raw('t."driverId"'))
        ->leftJoin('sales_employees_flat as emp_eid', function ($join) {
            $join->on(DB::raw('emp_eid."employeeId"'), '=', DB::raw('t."driverId"'));
        })
        ->whereNull('t.deleted_at')
        ->whereIn(DB::raw('t."vehicleId"'), $vehicleIds)
        ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('draft', 'intransit')");

    /*
     |--------------------------------------------------------------------------
     | Same trip level filters
     |--------------------------------------------------------------------------
     */
    $startDate = $filters['startDate'] ?? null;
    $endDate = $filters['endDate'] ?? null;

    if ($startDate && $endDate) {
        $query->whereRaw('t."startDateTime"::date BETWEEN ? AND ?', [$startDate, $endDate]);
    } elseif ($startDate) {
        $query->whereRaw('t."startDateTime"::date >= ?', [$startDate]);
    } elseif ($endDate) {
        $query->whereRaw('t."startDateTime"::date <= ?', [$endDate]);
    }

    $this->whereIds($query, 't.id', $filters['tripIds'] ?? null);
    $this->whereIds($query, 't."driverId"', $filters['driverIds'] ?? null);
    $this->whereIds($query, 't."vehicleId"', $filters['vehicleIds'] ?? null);

    $this->whereIds($query, 't."companyId"', $filters['companyIds'] ?? null);
    $this->whereIds($query, 't."supplierId"', $filters['vendorIds'] ?? null);
    $this->whereIds($query, 't."customerId"', $filters['customerIds'] ?? null);

    $tripTypes = $this->normalizeStrings($filters['tripType'] ?? null);

    if (!empty($tripTypes)) {
        $query->whereIn(DB::raw('LOWER(t."tripType")'), $tripTypes);
    }

    $vehicleArrangement = trim((string) ($filters['vehicleArrangement'] ?? ''));

    if ($vehicleArrangement !== '' && strtolower($vehicleArrangement) !== 'all') {
        $query->whereRaw('LOWER(COALESCE(t."vehicleArrangement", \'\')) = ?', [
            strtolower($vehicleArrangement),
        ]);
    }

    $search = trim((string) ($filters['search'] ?? ''));

    if ($search !== '') {
        $like = '%' . strtolower($search) . '%';

        $query->where(function ($q) use ($like) {
            $q->whereRaw('LOWER(COALESCE(t."voucherNumber", \'\')) LIKE ?', [$like])
                ->orWhereRaw('LOWER(COALESCE(t."tripTitle", \'\')) LIKE ?', [$like])
                ->orWhereRaw('LOWER(COALESCE(veh_status."tVehicleNo", \'\')) LIKE ?', [$like])
                ->orWhereRaw('LOWER(COALESCE(t."vehicleNumber", \'\')) LIKE ?', [$like])
                ->orWhereRaw('LOWER(COALESCE(emp_id."employeeName", \'\')) LIKE ?', [$like])
                ->orWhereRaw('LOWER(COALESCE(emp_eid."employeeName", \'\')) LIKE ?', [$like]);
        });
    }

    $rows = $query
        ->selectRaw('t."vehicleId" as "vehicleId"')
        ->selectRaw('COALESCE(veh_status."tVehicleNo", t."vehicleNumber") as "vehicleNo"')
        ->selectRaw("LOWER(COALESCE(t.status, '')) as status")
        ->selectRaw('COUNT(*) as total')
        ->groupByRaw('t."vehicleId"')
        ->groupByRaw('COALESCE(veh_status."tVehicleNo", t."vehicleNumber")')
        ->groupByRaw("LOWER(COALESCE(t.status, ''))")
        ->get();

    return $rows
        ->groupBy('vehicleId')
        ->map(function ($items, $vehicleId) {
            $counts = [
                'vehicleId' => (int) $vehicleId,
                'vehicleNo' => $items->first()->vehicleNo ?? null,
                'draft' => 0,
                'inTransit' => 0,
            ];

            foreach ($items as $item) {
                $status = strtolower((string) $item->status);
                $count = (int) $item->total;

                if ($status === 'draft') {
                    $counts['draft'] = $count;
                }

                if (in_array($status, ['intransit', 'in_transit', 'in-transit'], true)) {
                    $counts['inTransit'] = $count;
                }
            }

            return $counts;
        })
        ->values();
}

    private function whereIds($query, string $column, mixed $value): void
    {
        $ids = $this->normalizeIds($value);

        if (!empty($ids)) {
            $query->whereIn(DB::raw($column), $ids);
        }
    }

    private function normalizeIds(mixed $value): array
    {
        if ($value === null || $value === '' || strtolower((string) $value) === 'all') {
            return [];
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $value = $decoded;
            } else {
                $value = explode(',', $value);
            }
        }

        if (!is_array($value)) {
            $value = [$value];
        }

        return collect($value)
            ->map(fn ($v) => trim((string) $v))
            ->filter(fn ($v) => $v !== '' && strtolower($v) !== 'all')
            ->map(fn ($v) => (int) $v)
            ->filter(fn ($v) => $v > 0)
            ->unique()
            ->values()
            ->all();
    }

    private function normalizeStrings(mixed $value): array
    {
        if ($value === null || $value === '' || strtolower((string) $value) === 'all') {
            return [];
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $value = $decoded;
            } else {
                $value = explode(',', $value);
            }
        }

        if (!is_array($value)) {
            $value = [$value];
        }

        return collect($value)
            ->map(fn ($v) => strtolower(trim((string) $v)))
            ->filter(fn ($v) => $v !== '' && $v !== 'all')
            ->unique()
            ->values()
            ->all();
    }

    private function toFloat(mixed $value): float
    {
        return is_numeric($value) ? (float) $value : 0;
    }

    private function ledgerNameExpression(string $alias): string
    {
        return "COALESCE({$alias}.\"name\", NULL)";
    }
}