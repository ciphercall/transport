<?php

namespace App\Services\Transport;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TripCustomerBillReportService
{
    private string $billTable = 'trip_customer_bills';
    private string $tripTable = 't_trips';

    private array $joined = [
        'trip' => false,
        'vehicle' => false,
        'driver' => false,
        'company' => false,
        'head' => false,
        'customer' => false,
    ];

    private ?string $customerTable = null;

    public function report(array $filters): array
    {
        $this->resetJoinFlags();

        $baseQuery = $this->baseQuery($filters);

        $summary = $this->summary(clone $baseQuery);
        $customerSummary = $this->customerSummary(clone $baseQuery);
        $headSummary = $this->headSummary(clone $baseQuery);

        $items = $this->selectRows($baseQuery)
            ->orderByDesc('cb.date')
            ->orderByDesc('cb.id')
            ->get();

        $items = $this->decorateRows($items);

        return [
            'success' => true,
            'message' => 'Approved customer bill wise report loaded successfully.',
            'summary' => $summary,
            'customerSummary' => $customerSummary,
            'headSummary' => $headSummary,
            'data' => $items->values(),
            'meta' => [
                'total' => $items->count(),
                'pagination' => false,
            ],
        ];
    }

    private function baseQuery(array $filters)
    {
        $query = DB::table($this->billTable . ' as cb');

        if (
            Schema::hasTable($this->tripTable) &&
            $this->hasColumn($this->billTable, 'trip_id') &&
            $this->hasColumn($this->tripTable, 'id')
        ) {
            $query->leftJoin($this->tripTable . ' as tr', 'tr.id', '=', 'cb.trip_id');
            $this->joined['trip'] = true;
        }

        if ($this->joined['trip'] && Schema::hasTable('t_vehicles')) {
            $vehicleFk = $this->firstColumn($this->tripTable, [
                'vehicleId',
                'vehicle_id',
                'vehicleID',
            ]);

            if ($vehicleFk && $this->hasColumn('t_vehicles', 'id')) {
                $query->leftJoin('t_vehicles as veh', 'veh.id', '=', 'tr.' . $vehicleFk);
                $this->joined['vehicle'] = true;
            }
        }

        if ($this->joined['trip'] && Schema::hasTable('sales_employees_flat')) {
            $driverFk = $this->firstColumn($this->tripTable, [
                'driverId',
                'driver_id',
                'driverID',
            ]);

            if ($driverFk && $this->hasColumn('sales_employees_flat', 'employeeId')) {
                $query->leftJoin('sales_employees_flat as emp', 'emp.employeeId', '=', 'tr.' . $driverFk);
                $this->joined['driver'] = true;
            }
        }

        if ($this->joined['trip'] && Schema::hasTable('companies')) {
            $companyFk = $this->firstColumn($this->tripTable, [
                'companyId',
                'company_id',
            ]);

            if ($companyFk && $this->hasColumn('companies', 'id')) {
                $query->leftJoin('companies as com', 'com.id', '=', 'tr.' . $companyFk);
                $this->joined['company'] = true;
            }
        }

        if (
            Schema::hasTable('account_ledger_name') &&
            $this->hasColumn($this->billTable, 'head_id') &&
            $this->hasColumn('account_ledger_name', 'id')
        ) {
            $query->leftJoin('account_ledger_name as head', 'head.id', '=', 'cb.head_id');
            $this->joined['head'] = true;
        }

        $this->joinCustomerIfPossible($query);

        $this->applyFilters($query, $filters);

        return $query;
    }

    // private function selectRows($query)
    // {
    //     $selects = [
    //         'cb.id as billId',
    //         'cb.trip_id as tripId',
    //         'cb.customer_id as customerId',
    //         'cb.head_id as headId',
    //         'cb.date as billDate',
    //         'cb.voucher_number as voucherNumber',
    //         'cb.amount as amount',
    //         'cb.note as note',
    //         'cb.status as status',
    //         'cb.tripType as tripType',
    //         'cb.phoneNumber as phoneNumber',
    //         'cb.loadPointIds as loadPointIds',
    //         'cb.unloadPointIds as unloadPointIds',
    //         'cb.referenceName as referenceName',
    //         'cb.cr_by as createdBy',
    //         'cb.app_by as approvedBy',
    //         'cb.created_at as createdAt',
    //         'cb.updated_at as updatedAt',
    //     ];

    //     $query->select($selects);

    //     if ($this->joined['trip']) {
    //         $query->addSelect([
    //             $this->coalesceSelect($this->tripTable, 'tr', [
    //                 'trip_code',
    //                 'tripCode',
    //                 'tripNo',
    //                 'voucher_no',
    //                 'voucherNo',
    //                 'code',
    //             ], 'tripCode'),

    //             $this->coalesceSelect($this->tripTable, 'tr', [
    //                 'tripTitle',
    //                 'trip_title',
    //                 'title',
    //                 'description',
    //             ], 'tripTitle'),

    //             $this->coalesceSelect($this->tripTable, 'tr', [
    //                 'status',
    //             ], 'tripStatus'),
    //         ]);
    //     }

    //     if ($this->joined['vehicle']) {
    //         $query->addSelect([
    //             $this->coalesceSelect('t_vehicles', 'veh', [
    //                 'tVehicleNo',
    //                 'vehicleNo',
    //                 'vehicle_no',
    //                 'numberPlate',
    //                 'number_plate',
    //                 'registrationNo',
    //             ], 'vehicleNo'),
    //         ]);
    //     }

    //     if ($this->joined['driver']) {
    //         $query->addSelect([
    //             $this->coalesceSelect('sales_employees_flat', 'emp', [
    //                 'employeeName',
    //                 'employee_name',
    //                 'name',
    //             ], 'driverName'),
    //         ]);
    //     }

    //     if ($this->joined['company']) {
    //         $query->addSelect([
    //             $this->coalesceSelect('companies', 'com', [
    //                 'nameEn',
    //                 'name_en',
    //                 'name',
    //                 'companyName',
    //             ], 'companyName'),
    //         ]);
    //     }

    //     if ($this->joined['head']) {
    //         $query->addSelect([
    //             $this->coalesceSelect('account_ledger_name', 'head', [
    //                 'ledgerName',
    //                 'ledger_name',
    //                 'name',
    //                 'accountName',
    //             ], 'headName'),
    //         ]);
    //     }

    //     if ($this->joined['customer'] && $this->customerTable) {
    //         $query->addSelect([
    //             $this->coalesceSelect($this->customerTable, 'cus', [
    //                 'name',
    //                 'customerName',
    //                 'customer_name',
    //                 'clientName',
    //                 'client_name',
    //                 'tradeName',
    //                 'trade_name',
    //             ], 'customerName'),
    //         ]);
    //     } else {
    //         $query->addSelect(
    //             DB::raw($this->q('cb.referenceName') . ' as ' . $this->q('customerName'))
    //         );
    //     }

    //     return $query;
    // }

    private function selectRows($query)
{
    $selects = [
        'cb.id as billId',
        'cb.trip_id as tripId',
        'cb.customer_id as customerId',
        'cb.head_id as headId',
        'cb.date as billDate',
        'cb.voucher_number as voucherNumber',
        'cb.amount as amount',
        'cb.note as note',
        'cb.status as status',
        'cb.tripType as tripType',
        'cb.phoneNumber as phoneNumber',
        'cb.loadPointIds as loadPointIds',
        'cb.unloadPointIds as unloadPointIds',
        'cb.referenceName as referenceName',
        'cb.cr_by as createdBy',
        'cb.app_by as approvedBy',
        'cb.created_at as createdAt',
        'cb.updated_at as updatedAt',
    ];

    $query->select($selects);

    if ($this->joined['trip']) {
        $query->addSelect([
            DB::raw("('TP-' || LPAD(tr.id::text, 4, '0')) as " . $this->q('tripCode')),

            DB::raw("(
                '(' || 'TP-' || LPAD(tr.id::text, 4, '0') || ') ' ||
                COALESCE(tr.\"tripTitle\", '')
            ) as " . $this->q('tripTitle')),

            $this->coalesceSelect($this->tripTable, 'tr', [
                'status',
            ], 'tripStatus'),
        ]);
    }

    if ($this->joined['vehicle']) {
        $query->addSelect([
            $this->coalesceSelect('t_vehicles', 'veh', [
                'tVehicleNo',
                'vehicleNo',
                'vehicle_no',
                'numberPlate',
                'number_plate',
                'registrationNo',
            ], 'vehicleNo'),
        ]);
    }

    if ($this->joined['driver']) {
        $query->addSelect([
            $this->coalesceSelect('sales_employees_flat', 'emp', [
                'employeeName',
                'employee_name',
                'name',
            ], 'driverName'),
        ]);
    }

    if ($this->joined['company']) {
        $query->addSelect([
            $this->coalesceSelect('companies', 'com', [
                'nameEn',
                'name_en',
                'name',
                'companyName',
            ], 'companyName'),
        ]);
    }

    if ($this->joined['head']) {
        $query->addSelect([
            $this->coalesceSelect('account_ledger_name', 'head', [
                'ledgerName',
                'ledger_name',
                'name',
                'accountName',
            ], 'headName'),
        ]);
    }

    if ($this->joined['customer'] && $this->customerTable) {
        $query->addSelect([
            $this->coalesceSelect($this->customerTable, 'cus', [
                'name',
                'customerName',
                'customer_name',
                'clientName',
                'client_name',
                'tradeName',
                'trade_name',
            ], 'customerName'),
        ]);
    } else {
        $query->addSelect(
            DB::raw($this->q('cb.referenceName') . ' as ' . $this->q('customerName'))
        );
    }

    return $query;
}

    private function applyFilters($query, array $filters): void
    {
        /*
         |--------------------------------------------------------------------------
         | Always approved data only
         |--------------------------------------------------------------------------
         */
        if ($this->hasColumn($this->billTable, 'status')) {
            // $query->whereRaw('LOWER(cb.status) = ?', ['approved']);
            $query->whereRaw("LOWER(COALESCE(cb.status, '')) IN ('approved', 'settled')");
        }

        // Only delivered trip data
        if ($this->joined['trip'] && $this->hasColumn($this->tripTable, 'status')) {
            // $query->whereRaw("LOWER(COALESCE(tr.status, '')) = ?", ['delivered']);
            $query->whereRaw("LOWER(COALESCE(tr.status, '')) IN ('delivered', 'settled')");
        }

        //  deleted trip
        if ($this->joined['trip'] && $this->hasColumn($this->tripTable, 'deleted_at')) {
            $query->whereNull('tr.deleted_at');
        }

        $startDate = $filters['startDate'] ?? null;
        $endDate = $filters['endDate'] ?? null;

        if ($startDate && $endDate) {
            $query->whereBetween('cb.date', [$startDate, $endDate]);
        } elseif ($startDate) {
            $query->whereDate('cb.date', '>=', $startDate);
        } elseif ($endDate) {
            $query->whereDate('cb.date', '<=', $endDate);
        }

        $this->whereIds($query, $this->billTable, 'cb', ['trip_id'], $filters['tripIds'] ?? null);
        $this->whereIds($query, $this->billTable, 'cb', ['customer_id'], $filters['customerIds'] ?? null);
        $this->whereIds($query, $this->billTable, 'cb', ['head_id'], $filters['headIds'] ?? null);

        $tripTypes = $this->normalizeStrings($filters['tripType'] ?? null);

        if (!empty($tripTypes)) {
            if ($this->hasColumn($this->billTable, 'tripType')) {
                $query->whereIn('cb.tripType', $tripTypes);
            } elseif ($this->joined['trip']) {
                $tripTypeCol = $this->firstColumn($this->tripTable, ['tripType', 'trip_type']);

                if ($tripTypeCol) {
                    $query->whereIn('tr.' . $tripTypeCol, $tripTypes);
                }
            }
        }

        if ($this->joined['trip']) {
            $this->whereIds($query, $this->tripTable, 'tr', [
                'vehicleId',
                'vehicle_id',
                'vehicleID',
            ], $filters['vehicleIds'] ?? null);

            $this->whereIds($query, $this->tripTable, 'tr', [
                'companyId',
                'company_id',
            ], $filters['companyIds'] ?? null);

            $this->whereIds($query, $this->tripTable, 'tr', [
                'vendorId',
                'vendor_id',
                'supplierId',
                'supplier_id',
            ], $filters['vendorIds'] ?? null);

            $this->whereIds($query, $this->tripTable, 'tr', [
                'tripDepartmentId',
                'trip_department_id',
                'departmentId',
                'department_id',
            ], $filters['tripDepartmentIds'] ?? null);

            $vehicleMode = $filters['vehicleMode'] ?? null;

            if ($vehicleMode) {
                $vehicleModeCol = $this->firstColumn($this->tripTable, [
                    'vehicleMode',
                    'vehicle_mode',
                    'vehicleType',
                    'vehicle_type',
                    'transportType',
                    'transport_type',
                ]);

                if ($vehicleModeCol) {
                    $query->where('tr.' . $vehicleModeCol, $vehicleMode);
                }
            }
        }

        if ($this->hasColumn($this->billTable, 'loadPointIds')) {
            $this->whereJsonIds($query, 'cb', 'loadPointIds', $filters['loadPointIds'] ?? null);
        }

        if ($this->hasColumn($this->billTable, 'unloadPointIds')) {
            $this->whereJsonIds($query, 'cb', 'unloadPointIds', $filters['unloadPointIds'] ?? null);
        }
    }

    private function summary($query): array
    {
        $amount = $this->q('cb.amount');

        $row = $query
            ->selectRaw('COUNT(*) as "totalBills"')
            ->selectRaw('COALESCE(SUM(' . $amount . '), 0) as "totalAmount"')
            ->first();

        return [
            'totalBills' => (int) ($row->totalBills ?? 0),
            'totalAmount' => (float) ($row->totalAmount ?? 0),
            'approvedAmount' => (float) ($row->totalAmount ?? 0),
        ];
    }

    private function customerSummary($query)
    {
        $amount = $this->q('cb.amount');
        $customerNameExpr = $this->customerNameExpression();

        return $query
            ->selectRaw($this->q('cb.customer_id') . ' as "customerId"')
            ->selectRaw($customerNameExpr . ' as "customerName"')
            ->selectRaw('COUNT(*) as "billCount"')
            ->selectRaw('COALESCE(SUM(' . $amount . '), 0) as "totalAmount"')
            ->groupBy('cb.customer_id')
            ->groupByRaw($customerNameExpr)
            ->orderByDesc(DB::raw('COALESCE(SUM(' . $amount . '), 0)'))
            ->get();
    }

    private function headSummary($query)
    {
        $amount = $this->q('cb.amount');
        $headNameExpr = $this->headNameExpression();

        return $query
            ->selectRaw($this->q('cb.head_id') . ' as "headId"')
            ->selectRaw($headNameExpr . ' as "headName"')
            ->selectRaw('COUNT(*) as "billCount"')
            ->selectRaw('COALESCE(SUM(' . $amount . '), 0) as "totalAmount"')
            ->groupBy('cb.head_id')
            ->groupByRaw($headNameExpr)
            ->orderByDesc(DB::raw('COALESCE(SUM(' . $amount . '), 0)'))
            ->get();
    }

    private function decorateRows($rows)
    {
        $allPointIds = [];

        foreach ($rows as $row) {
            $loadIds = $this->decodeIdArray($row->loadPointIds ?? null);
            $unloadIds = $this->decodeIdArray($row->unloadPointIds ?? null);

            $row->loadPointIds = $loadIds;
            $row->unloadPointIds = $unloadIds;

            $allPointIds = array_merge($allPointIds, $loadIds, $unloadIds);
        }

        $pointMap = $this->pointMap(array_values(array_unique($allPointIds)));

        foreach ($rows as $row) {
            $row->loadPointNames = collect($row->loadPointIds ?? [])
                ->map(fn ($id) => $pointMap[$id] ?? $id)
                ->values();

            $row->unloadPointNames = collect($row->unloadPointIds ?? [])
                ->map(fn ($id) => $pointMap[$id] ?? $id)
                ->values();

            $row->amount = (float) ($row->amount ?? 0);
        }

        return $rows;
    }

    private function joinCustomerIfPossible($query): void
    {
        if (!$this->hasColumn($this->billTable, 'customer_id')) {
            return;
        }

        $tables = [
            'customers',
            'transport_customers',
            'transport_clients',
            'clients',
            'dealers',
        ];

        foreach ($tables as $table) {
            if (Schema::hasTable($table) && $this->hasColumn($table, 'id')) {
                $query->leftJoin($table . ' as cus', 'cus.id', '=', 'cb.customer_id');
                $this->customerTable = $table;
                $this->joined['customer'] = true;
                return;
            }
        }
    }

    private function pointMap(array $ids): array
    {
        if (empty($ids)) {
            return [];
        }

        $tables = [
            'transport_points',
            'trip_points',
            'points',
            'locations',
            'areas',
        ];

        foreach ($tables as $table) {
            if (!Schema::hasTable($table) || !$this->hasColumn($table, 'id')) {
                continue;
            }

            $nameCol = $this->firstColumn($table, [
                'pointName',
                'point_name',
                'pointNameEn',
                'nameEn',
                'name_en',
                'name',
                'area_name_en',
                'locationName',
            ]);

            if (!$nameCol) {
                continue;
            }

            return DB::table($table)
                ->whereIn('id', $ids)
                ->pluck($nameCol, 'id')
                ->toArray();
        }

        return [];
    }

    private function whereIds($query, string $table, string $alias, array $columns, mixed $value): void
    {
        $ids = $this->normalizeIds($value);

        if (empty($ids)) {
            return;
        }

        $column = $this->firstColumn($table, $columns);

        if ($column) {
            $query->whereIn($alias . '.' . $column, $ids);
        }
    }

    private function whereJsonIds($query, string $alias, string $column, mixed $value): void
    {
        $ids = $this->normalizeIds($value);

        if (empty($ids)) {
            return;
        }

        $wrappedColumn = $this->q($alias . '.' . $column);

        $query->where(function ($q) use ($ids, $wrappedColumn) {
            foreach ($ids as $id) {
                $q->orWhereRaw(
                    "EXISTS (
                        SELECT 1
                        FROM jsonb_array_elements_text(
                            COALESCE(NULLIF($wrappedColumn::text, '')::jsonb, '[]'::jsonb)
                        ) AS jp(value)
                        WHERE jp.value = ?
                    )",
                    [(string) $id]
                );
            }
        });
    }

    private function customerNameExpression(): string
    {
        if ($this->joined['customer'] && $this->customerTable) {
            return $this->coalesceExpression($this->customerTable, 'cus', [
                'name',
                'customerName',
                'customer_name',
                'clientName',
                'client_name',
                'tradeName',
                'trade_name',
            ], $this->q('cb.referenceName'));
        }

        return 'COALESCE(' . $this->q('cb.referenceName') . ", '')";
    }

    private function headNameExpression(): string
    {
        if ($this->joined['head']) {
            return $this->coalesceExpression('account_ledger_name', 'head', [
                'ledgerName',
                'ledger_name',
                'name',
                'accountName',
            ], "'N/A'");
        }

        return "'N/A'";
    }

    private function coalesceSelect(string $table, string $alias, array $columns, string $as, string $fallback = 'NULL')
    {
        return DB::raw(
            $this->coalesceExpression($table, $alias, $columns, $fallback)
            . ' as '
            . $this->q($as)
        );
    }

    private function coalesceExpression(string $table, string $alias, array $columns, string $fallback = 'NULL'): string
    {
        $parts = [];

        foreach ($columns as $column) {
            if ($this->hasColumn($table, $column)) {
                $parts[] = $this->q($alias . '.' . $column);
            }
        }

        if (empty($parts)) {
            return $fallback;
        }

        $parts[] = $fallback;

        return 'COALESCE(' . implode(', ', $parts) . ')';
    }

    private function firstColumn(string $table, array $columns): ?string
    {
        foreach ($columns as $column) {
            if ($this->hasColumn($table, $column)) {
                return $column;
            }
        }

        return null;
    }

    private function hasColumn(string $table, string $column): bool
    {
        return Schema::hasTable($table) && Schema::hasColumn($table, $column);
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
            $value = explode(',', $value);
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

    private function decodeIdArray(mixed $value): array
    {
        if ($value === null || $value === '') {
            return [];
        }

        if (is_array($value)) {
            $arr = $value;
        } elseif (is_string($value)) {
            $decoded = json_decode($value, true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $arr = $decoded;
            } else {
                $arr = explode(',', $value);
            }
        } else {
            $arr = [$value];
        }

        return collect($arr)
            ->map(fn ($v) => trim((string) $v))
            ->filter(fn ($v) => $v !== '')
            ->values()
            ->all();
    }

    private function q(string $value): string
    {
        return DB::connection()->getQueryGrammar()->wrap($value);
    }

    private function resetJoinFlags(): void
    {
        $this->joined = [
            'trip' => false,
            'vehicle' => false,
            'driver' => false,
            'company' => false,
            'head' => false,
            'customer' => false,
        ];

        $this->customerTable = null;
    }
}