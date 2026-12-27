<?php

namespace App\Services\Transport;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TripSupplierBillReportService
{
    private string $billTable = 'trip_supplier_bills';
    private string $tripTable = 't_trips';

    private array $joined = [
        'trip' => false,
        'vehicle' => false,
        'driver' => false,
        'company' => false,
        'head' => false,
        'supplier' => false,
    ];

    private ?string $supplierTable = null;

    public function report(array $filters): array
    {
        $this->resetJoinFlags();

        $baseQuery = $this->baseQuery($filters);

        $summary = $this->summary(clone $baseQuery);
        $supplierSummary = $this->supplierSummary(clone $baseQuery);
        $headSummary = $this->headSummary(clone $baseQuery);

        $items = $this->selectRows($baseQuery)
            ->orderByDesc('cb.date')
            ->orderByDesc('cb.id')
            ->get();

        $items = $this->decorateRows($items);

        return [
            'success' => true,
            'message' => 'Approved supplier bill wise report loaded successfully.',
            'summary' => $summary,
            'supplierSummary' => $supplierSummary,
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

        $this->joinSupplierIfPossible($query);

        $this->applyFilters($query, $filters);

        return $query;
    }

    private function selectRows($query)
    {
        $selects = [
            'cb.id as billId',
            'cb.trip_id as tripId',
            'cb.supplierId as supplierId',
            'cb.head_id as headId',
            'cb.date as billDate',
            'cb.voucher_number as voucherNumber',
            'cb.amount as amount',
            'cb.note as note',
            'cb.status as status',
            'cb.cr_by as createdBy',
            'cb.app_by as approvedBy',
            'cb.created_at as createdAt',
            'cb.updated_at as updatedAt',
        ];

        $query->select($selects);

        // if ($this->joined['trip']) {
        //     $query->addSelect([
        //         $this->coalesceSelect($this->tripTable, 'tr', [
        //             'trip_code',
        //             'tripCode',
        //             'tripNo',
        //             'voucher_no',
        //             'voucherNo',
        //             'code',
        //         ], 'tripCode'),

        //         $this->coalesceSelect($this->tripTable, 'tr', [
        //             'tripTitle',
        //             'trip_title',
        //             'title',
        //             'description',
        //         ], 'tripTitle'),

        //         $this->coalesceSelect($this->tripTable, 'tr', [
        //             'status',
        //         ], 'tripStatus'),
        //     ]);
        // }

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

        if ($this->joined['supplier'] && $this->supplierTable) {
            $query->addSelect([
                $this->coalesceSelect($this->supplierTable, 'sup', [
                    'name',
                    'supplierName',
                    'supplier_name',
                    'vendorName',
                    'vendor_name',
                    'tradeName',
                    'trade_name',
                    'companyName',
                    'company_name',
                ], 'supplierName'),
            ]);
        } else {
            $query->addSelect(
                DB::raw("'N/A' as " . $this->q('supplierName'))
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

        // Deleted trip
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
        $this->whereIds($query, $this->billTable, 'cb', ['supplierId', 'supplier_id'], $filters['supplierIds'] ?? null);
        $this->whereIds($query, $this->billTable, 'cb', ['head_id'], $filters['headIds'] ?? null);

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

            $tripTypes = $this->normalizeStrings($filters['tripType'] ?? null);

            if (!empty($tripTypes)) {
                $tripTypeCol = $this->firstColumn($this->tripTable, [
                    'tripType',
                    'trip_type',
                ]);

                if ($tripTypeCol) {
                    $query->whereIn('tr.' . $tripTypeCol, $tripTypes);
                }
            }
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

    private function supplierSummary($query)
    {
        $amount = $this->q('cb.amount');
        $supplierNameExpr = $this->supplierNameExpression();
        $supplierColumn = $this->firstColumn($this->billTable, ['supplierId', 'supplier_id']);

        if (!$supplierColumn) {
            return collect();
        }

        return $query
            ->selectRaw($this->q('cb.' . $supplierColumn) . ' as "supplierId"')
            ->selectRaw($supplierNameExpr . ' as "supplierName"')
            ->selectRaw('COUNT(*) as "billCount"')
            ->selectRaw('COALESCE(SUM(' . $amount . '), 0) as "totalAmount"')
            ->groupBy('cb.' . $supplierColumn)
            ->groupByRaw($supplierNameExpr)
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
        foreach ($rows as $row) {
            $row->amount = (float) ($row->amount ?? 0);
        }

        return $rows;
    }

    private function joinSupplierIfPossible($query): void
    {
        $supplierColumn = $this->firstColumn($this->billTable, [
            'supplierId',
            'supplier_id',
        ]);

        if (!$supplierColumn) {
            return;
        }

        $tables = [
            'suppliers',
            'vendors',
            'transport_suppliers',
            'transport_vendors',
            'dealers',
        ];

        foreach ($tables as $table) {
            if (Schema::hasTable($table) && $this->hasColumn($table, 'id')) {
                $query->leftJoin($table . ' as sup', 'sup.id', '=', 'cb.' . $supplierColumn);
                $this->supplierTable = $table;
                $this->joined['supplier'] = true;
                return;
            }
        }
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

    private function supplierNameExpression(): string
    {
        if ($this->joined['supplier'] && $this->supplierTable) {
            return $this->coalesceExpression($this->supplierTable, 'sup', [
                'name',
                'supplierName',
                'supplier_name',
                'vendorName',
                'vendor_name',
                'tradeName',
                'trade_name',
                'companyName',
                'company_name',
            ], "'N/A'");
        }

        return "'N/A'";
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
            'supplier' => false,
        ];

        $this->supplierTable = null;
    }
}