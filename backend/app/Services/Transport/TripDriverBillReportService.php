<?php

namespace App\Services\Transport;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TripDriverBillReportService
{
    public function report(array $filters): array
    {
        $suspenseRows   = $this->getSuspenseIssueRows($filters);
        $expenseRows    = $this->getExpenseRows($filters);
        $fuelRows       = $this->getFuelRows($filters);        // outside fuel
        $insideFuelRows = $this->getInsideFuelRows($filters);  // inside fuel
        $settlementRows = $this->getSettlementRows($filters);

        $rows = collect()
            ->merge($suspenseRows)
            ->merge($expenseRows)
            ->merge($fuelRows)
            ->merge($insideFuelRows)
            ->merge($settlementRows)
            ->map(fn ($row) => $this->formatRow($row));

        $settlementIds = $rows
            ->where('sourceType', 'settlement')
            ->pluck('sourceId')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $detailsBySettlement = $this->getSettlementDetails($settlementIds);

        $rows = $rows->map(function ($row) use ($detailsBySettlement) {
            if ($row['sourceType'] === 'settlement') {
                $row['settlementDetails'] = $detailsBySettlement[$row['sourceId']] ?? [];
            }

            return $row;
        });

        $rows = $rows
            ->sortByDesc(fn ($row) => ($row['billDate'] ?? '0000-00-00') . '-' . str_pad((string) ($row['sourceId'] ?? 0), 10, '0', STR_PAD_LEFT))
            ->values();

            $driverIds = $rows
            ->pluck('driverId')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $driverTripStatusCounts = $this->getDriverTripStatusCounts($filters, $driverIds)
            ->keyBy('driverId');

        return [
            'success' => true,
            'message' => 'Driver bill report loaded successfully.',
            'summary' => $this->summary($rows),
            // 'driverSummary' => $this->driverSummary($rows),
            'driverSummary' => $this->driverSummary($rows, $driverTripStatusCounts),
            'meta' => [
                'totalDrivers' => $rows->pluck('driverId')->filter()->unique()->count(),
                'totalRows' => $rows->count(),
                'pagination' => false,
            ],
        ];
    }
    private function getSuspenseIssueRows(array $filters): Collection
    {
        $query = DB::table('trip_suspense_issues as s')
            ->leftJoin(DB::raw($this->tripBaseSql() . ' as vt'), 'vt.id', '=', 's.trip_id')
            ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', 's.driver_id')
            ->leftJoin('sales_employees_flat as emp_eid', 'emp_eid.employeeId', '=', 's.driver_id')
            ->leftJoin('t_vehicles as veh', 'veh.id', '=', 's.vehicle_id')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 's.account_head')
            ->leftJoin('account_ledger_name as payhead', 'payhead.id', '=', 's.paymentHead_id')
            // ->whereRaw("LOWER(COALESCE(s.status, '')) = ?", ['approved']);
            ->whereRaw("LOWER(COALESCE(s.status, '')) IN ('approved', 'settled')");

        $this->applyCommonFilters($query, 's', 'issue_date', $filters);

        return $query
            ->selectRaw("'suspense_issue' as \"sourceType\"")
            ->selectRaw("'Driver Advance/Suspense' as \"sourceLabel\"")
            ->selectRaw('s.id as "sourceId"')
            ->selectRaw('s.trip_id as "tripId"')
            ->selectRaw('s.driver_id as "driverId"')
            ->selectRaw('s.vehicle_id as "vehicleId"')
            ->selectRaw('s.issue_date as "billDate"')
            ->selectRaw('s.voucher_number as "voucherNo"')
            ->selectRaw('s.advance_amount as "amount"')
            ->selectRaw('NULL::numeric as "quantity"')
            ->selectRaw('NULL::numeric as "unitPrice"')
            ->selectRaw('NULL::numeric as "odometer"')
            ->selectRaw('s.payment_method as "paymentMethod"')
            ->selectRaw('s.account_head as "headId"')
            ->selectRaw($this->ledgerNameExpression('head') . ' as "headName"')

            // FIXED: mixed-case column quoted
            ->selectRaw('s."paymentHead_id" as "paymentHeadId"')

            ->selectRaw($this->ledgerNameExpression('payhead') . ' as "paymentHeadName"')
            ->selectRaw('NULL::bigint as "fuelId"')
            ->selectRaw('NULL::text as "fuelName"')
            ->selectRaw('s.purpose as "purpose"')
            ->selectRaw('s.note as "note"')
            ->selectRaw('s.settled_amount as "settledAmount"')
            ->selectRaw('s.remaining_amount as "remainingAmount"')
            ->selectRaw('s.settled_at as "settledAt"')
            ->selectRaw('s.status as "status"')
            ->selectRaw('s.cr_by as "createdBy"')
            ->selectRaw('s.app_by as "approvedBy"')
            ->selectRaw('s.created_at as "createdAt"')
            ->selectRaw('s.updated_at as "updatedAt"')
            ->selectRaw($this->tripSelects())
            ->get();
    }

    private function getExpenseRows(array $filters): Collection
{
    $query = DB::table('trip_expenses as e')
        ->leftJoin(DB::raw($this->tripBaseSql() . ' as vt'), 'vt.id', '=', 'e.trip_id')
        ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', 'e.driver_id')
        ->leftJoin('sales_employees_flat as emp_eid', 'emp_eid.employeeId', '=', 'e.driver_id')
        ->leftJoin('t_vehicles as veh', 'veh.id', '=', 'e.vehicle_id')
        ->leftJoin('account_ledger_name as head', 'head.id', '=', 'e.expense_head_id')
        ->leftJoin('account_ledger_name as payhead', 'payhead.id', '=', 'e.paymentHead_id')
        // ->whereRaw("LOWER(COALESCE(e.status, '')) = ?", ['approved']);
        ->whereRaw("LOWER(COALESCE(e.status, '')) IN ('approved', 'authorized', 'settled')");

    $this->applyCommonFilters($query, 'e', 'date', $filters);

    return $query
        ->selectRaw("'trip_expense' as \"sourceType\"")
        ->selectRaw("'Trip Expense' as \"sourceLabel\"")
        ->selectRaw('e.id as "sourceId"')
        ->selectRaw('e.trip_id as "tripId"')
        ->selectRaw('e.driver_id as "driverId"')
        ->selectRaw('e.vehicle_id as "vehicleId"')
        ->selectRaw('e.date as "billDate"')
        ->selectRaw('e.voucher_number as "voucherNo"')
        ->selectRaw('e.amount as "amount"')
        ->selectRaw('NULL::numeric as "quantity"')
        ->selectRaw('NULL::numeric as "unitPrice"')
        ->selectRaw('NULL::numeric as "odometer"')
        ->selectRaw('e.payment_method as "paymentMethod"')
        ->selectRaw('e.expense_head_id as "headId"')
        ->selectRaw($this->ledgerNameExpression('head') . ' as "headName"')

        // FIXED: mixed-case column quoted
        ->selectRaw('e."paymentHead_id" as "paymentHeadId"')

        ->selectRaw($this->ledgerNameExpression('payhead') . ' as "paymentHeadName"')
        ->selectRaw('NULL::bigint as "fuelId"')
        ->selectRaw('NULL::text as "fuelName"')
        ->selectRaw('NULL::text as "purpose"')
        ->selectRaw('e.note as "note"')
        ->selectRaw('NULL::numeric as "settledAmount"')
        ->selectRaw('NULL::numeric as "remainingAmount"')
        ->selectRaw('e.settled_at as "settledAt"')
        ->selectRaw('e.status as "status"')
        ->selectRaw('e.cr_by as "createdBy"')
        ->selectRaw('e.app_by as "approvedBy"')
        ->selectRaw('e.created_at as "createdAt"')
        ->selectRaw('e.updated_at as "updatedAt"')
        ->selectRaw($this->tripSelects())
        ->get();
}

    private function getFuelRows(array $filters): Collection
    {
        $query = DB::table('trip_fuel_details as f')
            ->leftJoin(DB::raw($this->tripBaseSql() . ' as vt'), 'vt.id', '=', 'f.trip_id')
            ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', 'f.driver_id')
            ->leftJoin('sales_employees_flat as emp_eid', 'emp_eid.employeeId', '=', 'f.driver_id')
            ->leftJoin('t_vehicles as veh', 'veh.id', '=', 'f.vehicle_id')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 'f.head_id')
            // ->whereRaw("LOWER(COALESCE(f.status, '')) = ?", ['approved']);
            ->whereRaw("LOWER(COALESCE(f.status, '')) IN ('approved', 'settled')");

        $fuelNameSql = 'NULL::text';

        if (Schema::hasTable('fuels')) {
            $query->leftJoin('fuels as fuel', 'fuel.id', '=', 'f.fuel_id');
            $fuelNameSql = $this->fuelNameExpression();
        }

        $this->applyCommonFilters($query, 'f', 'fuel_date', $filters);

        return $query
            ->selectRaw("'trip_fuel' as \"sourceType\"")
            ->selectRaw("'Trip Fuel' as \"sourceLabel\"")
            ->selectRaw('f.id as "sourceId"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.fuel_date as "billDate"')
            ->selectRaw('f.voucher_no as "voucherNo"')
            ->selectRaw('f.total_amount as "amount"')
            ->selectRaw('f.fuel_qty as "quantity"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.payment_source as "paymentMethod"')
            ->selectRaw('f.head_id as "headId"')
            ->selectRaw($this->ledgerNameExpression('head') . ' as "headName"')
            ->selectRaw('NULL::bigint as "paymentHeadId"')
            ->selectRaw('NULL::text as "paymentHeadName"')
            ->selectRaw('f.fuel_id as "fuelId"')
            ->selectRaw($fuelNameSql . ' as "fuelName"')
            ->selectRaw('f.source_type as "purpose"')
            ->selectRaw('f.note as "note"')
            ->selectRaw('NULL::numeric as "settledAmount"')
            ->selectRaw('NULL::numeric as "remainingAmount"')
            ->selectRaw('f.settled_at as "settledAt"')
            ->selectRaw('f.status as "status"')
            ->selectRaw('f."crBy" as "createdBy"')
            ->selectRaw('f."appBy" as "approvedBy"')
            ->selectRaw('f.created_at as "createdAt"')
            ->selectRaw('f.updated_at as "updatedAt"')
            ->selectRaw($this->tripSelects())
            ->get();
    }

    private function getInsideFuelRows(array $filters): Collection
    {
        if (!Schema::hasTable('t_fuel_issues')) {
            return collect();
        }

        $query = DB::table('t_fuel_issues as f')
            ->leftJoin(DB::raw($this->tripBaseSql() . ' as vt'), 'vt.id', '=', 'f.trip_id')
            ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', 'f.driver_id')
            ->leftJoin('sales_employees_flat as emp_eid', 'emp_eid.employeeId', '=', 'f.driver_id')
            ->leftJoin('t_vehicles as veh', 'veh.id', '=', 'f.vehicle_id')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 'f.ledger_id')
            ->leftJoin('products as pr', 'pr.id', '=', 'f.product_id')

            // Inside fuel status approved na, valid hobe
            // ->whereRaw("LOWER(COALESCE(f.status, '')) = ?", ['valid']);
            ->whereRaw("LOWER(COALESCE(f.status, '')) IN ('valid', 'settled')");

        $this->applyCommonFilters($query, 'f', 'issue_date', $filters);

        return $query
            ->selectRaw("'inside_fuel' as \"sourceType\"")
            ->selectRaw("'Inside Fuel' as \"sourceLabel\"")
            ->selectRaw('f.id as "sourceId"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.issue_date as "billDate"')
            ->selectRaw('f.issue_voucher as "voucherNo"')
            ->selectRaw('f.total_cost as "amount"')
            ->selectRaw('f.quantity as "quantity"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.issue_type as "paymentMethod"')
            ->selectRaw('f.ledger_id as "headId"')
            ->selectRaw($this->ledgerNameExpression('head') . ' as "headName"')
            ->selectRaw('NULL::bigint as "paymentHeadId"')
            ->selectRaw('NULL::text as "paymentHeadName"')

            // Inside fuel e product_id/productName as fuel display
            ->selectRaw('f.product_id as "fuelId"')
            ->selectRaw('COALESCE(pr."productName", CONCAT(\'Product ID: \', f.product_id::text)) as "fuelName"')

            ->selectRaw('f.issue_type as "purpose"')
            ->selectRaw('f.remarks as "note"')
            ->selectRaw('NULL::numeric as "settledAmount"')
            ->selectRaw('NULL::numeric as "remainingAmount"')
            ->selectRaw('NULL::timestamp as "settledAt"')
            ->selectRaw('f.status as "status"')
            ->selectRaw('f.cr_by as "createdBy"')
            ->selectRaw('f.app_by as "approvedBy"')
            ->selectRaw('f.created_at as "createdAt"')
            ->selectRaw('f.updated_at as "updatedAt"')
            ->selectRaw($this->tripSelects())
            ->get();
    }

    private function getSettlementRows(array $filters): Collection
    {
        $query = DB::table('trip_suspense_settlements as st')
            ->leftJoin(DB::raw($this->tripBaseSql() . ' as vt'), 'vt.id', '=', 'st.trip_id')
            ->leftJoin('sales_employees_flat as emp_id', 'emp_id.id', '=', 'st.driver_id')
            ->leftJoin('sales_employees_flat as emp_eid', 'emp_eid.employeeId', '=', 'st.driver_id')
            ->leftJoin('t_vehicles as veh', 'veh.id', '=', 'st.vehicle_id')
            ->leftJoin('account_ledger_name as payable', 'payable.id', '=', 'st.payable_id')
            ->leftJoin('account_ledger_name as receivable', 'receivable.id', '=', 'st.receivable_id')
            // ->whereRaw("LOWER(COALESCE(st.status, '')) = ?", ['approved']);
            ->whereRaw("LOWER(COALESCE(st.status, '')) IN ('approved', 'settled')");

        $this->applyCommonFilters($query, 'st', 'settlement_date', $filters);

        return $query
            ->selectRaw("'settlement' as \"sourceType\"")
            ->selectRaw("'Driver Settlement' as \"sourceLabel\"")
            ->selectRaw('st.id as "sourceId"')
            ->selectRaw('st.trip_id as "tripId"')
            ->selectRaw('st.driver_id as "driverId"')
            ->selectRaw('st.vehicle_id as "vehicleId"')
            ->selectRaw('st.settlement_date as "billDate"')
            ->selectRaw('NULL::text as "voucherNo"')
            ->selectRaw('st.used_total as "amount"')
            ->selectRaw('NULL::numeric as "quantity"')
            ->selectRaw('NULL::numeric as "unitPrice"')
            ->selectRaw('NULL::numeric as "odometer"')
            ->selectRaw('st.payment_method as "paymentMethod"')
            ->selectRaw('st.payable_id as "headId"')
            ->selectRaw($this->ledgerNameExpression('payable') . ' as "headName"')
            ->selectRaw('st.receivable_id as "paymentHeadId"')
            ->selectRaw($this->ledgerNameExpression('receivable') . ' as "paymentHeadName"')
            ->selectRaw('NULL::bigint as "fuelId"')
            ->selectRaw('NULL::text as "fuelName"')
            ->selectRaw('NULL::text as "purpose"')
            ->selectRaw('st.note as "note"')
            ->selectRaw('NULL::numeric as "settledAmount"')
            ->selectRaw('NULL::numeric as "remainingAmount"')
            ->selectRaw('st.approved_at as "settledAt"')
            ->selectRaw('st.status as "status"')
            ->selectRaw('st.cr_by as "createdBy"')
            ->selectRaw('st.app_by as "approvedBy"')
            ->selectRaw('st.created_at as "createdAt"')
            ->selectRaw('st.updated_at as "updatedAt"')
            ->selectRaw('st.advance_amount as "settlementAdvanceAmount"')
            ->selectRaw('st.expense_total as "settlementExpenseTotal"')
            ->selectRaw('st.fuel_total as "settlementFuelTotal"')
            ->selectRaw('st.used_total as "settlementUsedTotal"')
            ->selectRaw('st.return_amount as "settlementReturnAmount"')
            ->selectRaw('st.payable_amount as "settlementPayableAmount"')
            ->selectRaw('st.cash_return_received as "cashReturnReceived"')
            ->selectRaw('st.cash_paid_to_driver as "cashPaidToDriver"')
            ->selectRaw('st.driver_due_carried as "driverDueCarried"')
            ->selectRaw('st.driver_payable_carried as "driverPayableCarried"')
            ->selectRaw($this->tripSelects())
            ->get();
    }

    private function getSettlementDetails(array $settlementIds): array
{
    if (empty($settlementIds)) {
        return [];
    }

    $details = DB::table('trip_suspense_settlement_details as d')
        ->whereIn('d.settlement_id', $settlementIds)
        ->orderBy('d.id')
        ->get();

    $fuelIds = $details
        ->where('source_type', 'trip_fuel')
        ->pluck('source_id')
        ->filter()
        ->unique()
        ->values()
        ->all();

    $expenseIds = $details
        ->where('source_type', 'trip_expense')
        ->pluck('source_id')
        ->filter()
        ->unique()
        ->values()
        ->all();

    $suspenseIds = $details
        ->where('source_type', 'suspense_issue')
        ->pluck('source_id')
        ->filter()
        ->unique()
        ->values()
        ->all();

    $fuelMap = [];

    if (!empty($fuelIds)) {
        $fuelQuery = DB::table('trip_fuel_details as f')
            ->whereIn('f.id', $fuelIds)
            ->select([
                'f.id',
                'f.voucher_no',
                'f.fuel_id',
                'f.fuel_date',
                'f.fuel_qty',
                'f.unit_price',
                'f.total_amount',
                'f.odometer',
                'f.payment_source',
                'f.source_type',
                'f.note',
                'f.status',
            ]);

        if (Schema::hasTable('fuels')) {
            $fuelQuery->leftJoin('fuels as fuel', 'fuel.id', '=', 'f.fuel_id');

            if (Schema::hasColumn('fuels', 'name')) {
                $fuelQuery->selectRaw('fuel."name" as "fuelName"');
            } elseif (Schema::hasColumn('fuels', 'fuelName')) {
                $fuelQuery->selectRaw('fuel."fuelName" as "fuelName"');
            } elseif (Schema::hasColumn('fuels', 'fuel_name')) {
                $fuelQuery->selectRaw('fuel."fuel_name" as "fuelName"');
            } else {
                $fuelQuery->selectRaw("CONCAT('Fuel ID: ', f.fuel_id) as \"fuelName\"");
            }
        } else {
            $fuelQuery->selectRaw("CONCAT('Fuel ID: ', f.fuel_id) as \"fuelName\"");
        }

        $fuelMap = $fuelQuery
            ->get()
            ->keyBy('id')
            ->toArray();
    }

    $expenseMap = [];

    if (!empty($expenseIds)) {
        $expenseMap = DB::table('trip_expenses as e')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 'e.expense_head_id')
            ->whereIn('e.id', $expenseIds)
            ->select([
                'e.id',
                'e.voucher_number',
                'e.date',
                'e.amount',
                'e.payment_method',
                'e.expense_head_id',
                'e.note',
                'e.status',
            ])
            ->selectRaw('head."name" as "expenseHeadName"')
            ->get()
            ->keyBy('id')
            ->toArray();
    }

    $suspenseMap = [];

    if (!empty($suspenseIds)) {
        $suspenseMap = DB::table('trip_suspense_issues as s')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 's.account_head')
            ->whereIn('s.id', $suspenseIds)
            ->select([
                's.id',
                's.voucher_number',
                's.issue_date',
                's.advance_amount',
                's.payment_method',
                's.account_head',
                's.purpose',
                's.note',
                's.status',
            ])
            ->selectRaw('head."name" as "accountHeadName"')
            ->get()
            ->keyBy('id')
            ->toArray();
    }

    return $details
        ->groupBy('settlement_id')
        ->map(function ($items) use ($fuelMap, $expenseMap, $suspenseMap) {
            return $items->map(function ($item) use ($fuelMap, $expenseMap, $suspenseMap) {
                $extra = [];

                if ($item->source_type === 'trip_fuel') {
                    $fuel = $fuelMap[$item->source_id] ?? null;

                    $extra = [
                        'voucherNo' => $fuel->voucher_no ?? null,
                        'fuelId' => $fuel->fuel_id ?? null,
                        'fuelName' => $fuel->fuelName ?? null,
                        'fuelDate' => $fuel->fuel_date ?? null,
                        'fuelQty' => isset($fuel->fuel_qty) ? (float) $fuel->fuel_qty : 0,
                        'unitPrice' => isset($fuel->unit_price) ? (float) $fuel->unit_price : 0,
                        'totalAmount' => isset($fuel->total_amount) ? (float) $fuel->total_amount : 0,
                        'odometer' => isset($fuel->odometer) ? (float) $fuel->odometer : 0,
                        'paymentSource' => $fuel->payment_source ?? null,
                        'sourceTypeName' => $fuel->source_type ?? null,
                        'sourceStatus' => $fuel->status ?? null,
                    ];
                }

                if ($item->source_type === 'trip_expense') {
                    $expense = $expenseMap[$item->source_id] ?? null;

                    $extra = [
                        'voucherNo' => $expense->voucher_number ?? null,
                        'expenseDate' => $expense->date ?? null,
                        'expenseHeadId' => $expense->expense_head_id ?? null,
                        'expenseHeadName' => $expense->expenseHeadName ?? null,
                        'paymentMethod' => $expense->payment_method ?? null,
                        'sourceAmount' => isset($expense->amount) ? (float) $expense->amount : 0,
                        'sourceStatus' => $expense->status ?? null,
                    ];
                }

                if ($item->source_type === 'suspense_issue') {
                    $suspense = $suspenseMap[$item->source_id] ?? null;

                    $extra = [
                        'voucherNo' => $suspense->voucher_number ?? null,
                        'issueDate' => $suspense->issue_date ?? null,
                        'accountHeadId' => $suspense->account_head ?? null,
                        'accountHeadName' => $suspense->accountHeadName ?? null,
                        'paymentMethod' => $suspense->payment_method ?? null,
                        'purpose' => $suspense->purpose ?? null,
                        'sourceAmount' => isset($suspense->advance_amount) ? (float) $suspense->advance_amount : 0,
                        'sourceStatus' => $suspense->status ?? null,
                    ];
                }

                return array_merge([
                    'id' => $item->id,
                    'settlementId' => $item->settlement_id,
                    'sourceType' => $item->source_type,
                    'sourceId' => $item->source_id,
                    'amount' => (float) ($item->amount ?? 0),
                    'note' => $item->note,
                    'createdAt' => $item->created_at,
                    'updatedAt' => $item->updated_at,
                ], $extra);
            })->values()->all();
        })
        ->toArray();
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

        /*
        |--------------------------------------------------------------------------
        | Only delivered trip data
        |--------------------------------------------------------------------------
        */
        // $query->whereRaw("LOWER(COALESCE(vt.\"tripStatus\", '')) = ?", ['delivered']);
        $query->whereRaw("LOWER(COALESCE(vt.\"tripStatus\", '')) IN ('delivered', 'settled')");

        $this->whereIds($query, $alias . '.trip_id', $filters['tripIds'] ?? null);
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
                    ->orWhereRaw('LOWER(COALESCE(emp_eid."employeeName", \'\')) LIKE ?', [$like]);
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

                    t."status" as "tripStatus",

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
                    u."name" as "unitName"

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

            vt."tripStatus" as "tripStatus",

            vt."startDateTime" as "tripStartDateTime",
            vt."unloadDateTime" as "tripUnloadDateTime",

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
            'sourceType' => $row->sourceType,
            'sourceLabel' => $row->sourceLabel,
            'sourceId' => $row->sourceId,

            'tripId' => $row->tripId,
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

            'billDate' => $row->billDate,
            'voucherNo' => $row->voucherNo,
            'amount' => $this->toFloat($row->amount),
            'quantity' => $this->toFloat($row->quantity),
            'unitPrice' => $this->toFloat($row->unitPrice),
            'odometer' => $this->toFloat($row->odometer),

            'paymentMethod' => $row->paymentMethod,
            'headId' => $row->headId,
            'headName' => $row->headName,
            'paymentHeadId' => $row->paymentHeadId,
            'paymentHeadName' => $row->paymentHeadName,

            'fuelId' => $row->fuelId,
            'fuelName' => $row->fuelName,

            'purpose' => $row->purpose,
            'note' => $row->note,

            'settledAmount' => $this->toFloat($row->settledAmount),
            'remainingAmount' => $this->toFloat($row->remainingAmount),
            'settledAt' => $row->settledAt,

            'settlementAdvanceAmount' => $this->toFloat($row->settlementAdvanceAmount ?? 0),
            'settlementExpenseTotal' => $this->toFloat($row->settlementExpenseTotal ?? 0),
            'settlementFuelTotal' => $this->toFloat($row->settlementFuelTotal ?? 0),
            'settlementUsedTotal' => $this->toFloat($row->settlementUsedTotal ?? 0),
            'settlementReturnAmount' => $this->toFloat($row->settlementReturnAmount ?? 0),
            'settlementPayableAmount' => $this->toFloat($row->settlementPayableAmount ?? 0),
            'cashReturnReceived' => $this->toFloat($row->cashReturnReceived ?? 0),
            'cashPaidToDriver' => $this->toFloat($row->cashPaidToDriver ?? 0),
            'driverDueCarried' => $this->toFloat($row->driverDueCarried ?? 0),
            'driverPayableCarried' => $this->toFloat($row->driverPayableCarried ?? 0),

            'status' => $row->status,
            'createdBy' => $row->createdBy,
            'approvedBy' => $row->approvedBy,
            'createdAt' => $row->createdAt,
            'updatedAt' => $row->updatedAt,

            'settlementDetails' => [],
        ];
    }

    private function summary(Collection $rows): array
{
    $fuelRows = $rows->whereIn('sourceType', ['trip_fuel', 'inside_fuel']);

    return [
        'totalRows' => $rows->count(),
        'totalAdvanceAmount' => $rows->where('sourceType', 'suspense_issue')->sum('amount'),
        'totalExpenseAmount' => $rows->where('sourceType', 'trip_expense')->sum('amount'),
        'totalFuelAmount' => $fuelRows->sum('amount'),
        'totalFuelQty' => $fuelRows->sum('quantity'),
        'totalSettlementUsedAmount' => $rows->where('sourceType', 'settlement')->sum('settlementUsedTotal'),
        'totalSettlementReturnAmount' => $rows->where('sourceType', 'settlement')->sum('settlementReturnAmount'),
        'totalSettlementPayableAmount' => $rows->where('sourceType', 'settlement')->sum('settlementPayableAmount'),
        'totalCashReturnReceived' => $rows->where('sourceType', 'settlement')->sum('cashReturnReceived'),
        'totalCashPaidToDriver' => $rows->where('sourceType', 'settlement')->sum('cashPaidToDriver'),
    ];
}

    private function sourceSummary(Collection $rows): Collection
    {
        return $rows
            ->groupBy('sourceType')
            ->map(function ($items, $sourceType) {
                return [
                    'sourceType' => $sourceType,
                    'sourceLabel' => $items->first()['sourceLabel'] ?? $sourceType,
                    'rowCount' => $items->count(),
                    'totalAmount' => $items->sum('amount'),
                    'totalQty' => $items->sum('quantity'),
                    'totalSettlementUsedAmount' => $items->sum('settlementUsedTotal'),
                    'totalSettlementReturnAmount' => $items->sum('settlementReturnAmount'),
                    'totalSettlementPayableAmount' => $items->sum('settlementPayableAmount'),
                ];
            })
            ->values();
    }

    private function driverSummary(Collection $rows, Collection $driverTripStatusCounts): Collection
    {
        return $rows
            ->groupBy(function ($row) {
                return $row['driverId'] ?: 'no_driver';
            })
            ->map(function ($items, $driverKey) use ($driverTripStatusCounts) {
                $first = $items->first();

                $tripSummary = $this->tripSummary($items);
                $fuelItems = $items->whereIn('sourceType', ['trip_fuel', 'inside_fuel']);

                $driverId = $first['driverId'] ?? null;

                $statusCounts = $driverId && $driverTripStatusCounts->has((int) $driverId)
                    ? $driverTripStatusCounts->get((int) $driverId)
                    : [
                        'draft' => 0,
                        'inTransit' => 0,
                    ];


                return [
                    'driverId' => $first['driverId'] ?? null,
                    'driverName' => $first['driverName'] ?? 'No Driver',

                     // direct driver wise trip status count
                    'draft' => $statusCounts['draft'] ?? 0,
                    'inTransit' => $statusCounts['inTransit'] ?? 0,

                    'rowCount' => $items->count(),
                    'tripCount' => $tripSummary->count(),

                    'totalAdvanceAmount' => $items->where('sourceType', 'suspense_issue')->sum('amount'),
                    'totalExpenseAmount' => $items->where('sourceType', 'trip_expense')->sum('amount'),

                    // trip_fuel = outside fuel
                    // 'totalFuelAmount' => $items->where('sourceType', 'trip_fuel')->sum('amount'),
                    // 'totalFuelQty' => $items->where('sourceType', 'trip_fuel')->sum('quantity'),

                    'totalFuelAmount' => $fuelItems->sum('amount'),
                    'totalFuelQty' => $fuelItems->sum('quantity'),

                    'totalSettlementUsedAmount' => $items->where('sourceType', 'settlement')->sum('settlementUsedTotal'),
                    'totalSettlementReturnAmount' => $items->where('sourceType', 'settlement')->sum('settlementReturnAmount'),
                    'totalSettlementPayableAmount' => $items->where('sourceType', 'settlement')->sum('settlementPayableAmount'),

                    'totalCashReturnReceived' => $items->where('sourceType', 'settlement')->sum('cashReturnReceived'),
                    'totalCashPaidToDriver' => $items->where('sourceType', 'settlement')->sum('cashPaidToDriver'),

                    // tripSummary name change kore details
                    'details' => $tripSummary->values(),
                ];
            })
            ->values();
    }

    private function getDriverTripStatusCounts(array $filters, array $driverIds): Collection
{
    if (empty($driverIds) || !Schema::hasTable('t_trips')) {
        return collect();
    }

    $query = DB::table('t_trips as t')
        ->whereNull('t.deleted_at')
        ->whereIn(DB::raw('t."driverId"'), $driverIds);

    $startDate = $filters['startDate'] ?? null;
    $endDate = $filters['endDate'] ?? null;

    if ($startDate && $endDate) {
        $query->whereRaw('t."startDateTime"::date BETWEEN ? AND ?', [$startDate, $endDate]);
    } elseif ($startDate) {
        $query->whereRaw('t."startDateTime"::date >= ?', [$startDate]);
    } elseif ($endDate) {
        $query->whereRaw('t."startDateTime"::date <= ?', [$endDate]);
    }

    $this->whereIds($query, 't."companyId"', $filters['companyIds'] ?? null);
    $this->whereIds($query, 't."supplierId"', $filters['vendorIds'] ?? null);
    $this->whereIds($query, 't."customerId"', $filters['customerIds'] ?? null);
    $this->whereIds($query, 't."vehicleId"', $filters['vehicleIds'] ?? null);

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

    $rows = $query
        ->selectRaw('t."driverId" as "driverId"')
        ->selectRaw("LOWER(COALESCE(t.status, '')) as status")
        ->selectRaw('COUNT(*) as total')
        ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('draft', 'intransit')")
        ->groupByRaw('t."driverId"')
        ->groupByRaw("LOWER(COALESCE(t.status, ''))")
        ->get();

    return $rows
        ->groupBy('driverId')
        ->map(function ($items, $driverId) {
            $counts = [
                'driverId' => (int) $driverId,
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

    private function tripSummary(Collection $rows): Collection
    {
        return $rows
            ->groupBy(function ($row) {
                return $row['tripId'] ?: 'no_trip';
            })
            ->map(function ($items, $tripKey) {
                $first = $items->first();

                $fuelItems = $items->whereIn('sourceType', ['trip_fuel', 'inside_fuel']);

                $tripId = $first['tripId'] ?? null;

                return [
                    'tripId' => $tripId,
                    'tripCode' => $tripId
                        ? 'TP-' . str_pad((string) $tripId, 4, '0', STR_PAD_LEFT)
                        : null,

                    'tripVoucherNo' => $first['tripVoucherNo'] ?? null,
                    'challanNumber' => $first['challanNumber'] ?? null,
                    'tripTitle' => $first['tripTitle'] ?? null,
                    'tripType' => $first['tripType'] ?? null,
                    'tripStatus' => $first['tripStatus'] ?? null,
                    'orderNo' => $first['orderNo'] ?? null,

                    'tripStartDateTime' => $first['tripStartDateTime'] ?? null,
                    'tripUnloadDateTime' => $first['tripUnloadDateTime'] ?? null,

                    'companyId' => $first['companyId'] ?? null,
                    'companyName' => $first['companyName'] ?? null,

                    'driverId' => $first['driverId'] ?? null,
                    'driverName' => $first['driverName'] ?? null,
                    'helperName' => $first['helperName'] ?? null,

                    'vehicleId' => $first['vehicleId'] ?? null,
                    'vehicleNo' => $first['vehicleNo'] ?? null,
                    'vehicleArrangement' => $first['vehicleArrangement'] ?? null,
                    'outsideVehicleType' => $first['outsideVehicleType'] ?? null,
                    'outsideVehicleSize' => $first['outsideVehicleSize'] ?? null,
                    'outsideVehicleNo' => $first['outsideVehicleNo'] ?? null,

                    'customerId' => $first['customerId'] ?? null,
                    'customerName' => $first['customerName'] ?? null,

                    'supplierId' => $first['supplierId'] ?? null,
                    'supplierName' => $first['supplierName'] ?? null,

                    'goods' => $first['goods'] ?? null,
                    'tripQty' => $first['tripQty'] ?? 0,
                    'unitName' => $first['unitName'] ?? null,

                    'rowCount' => $items->count(),

                    // Trip wise source type summary
                    'sourceSummary' => $this->sourceSummary($items),

                    'totalAdvanceAmount' => $items->where('sourceType', 'suspense_issue')->sum('amount'),
                    'totalExpenseAmount' => $items->where('sourceType', 'trip_expense')->sum('amount'),

                    // trip_fuel = outside fuel
                    // 'totalFuelAmount' => $items->where('sourceType', 'trip_fuel')->sum('amount'),
                    // 'totalFuelQty' => $items->where('sourceType', 'trip_fuel')->sum('quantity'),

                    'totalFuelAmount' => $fuelItems->sum('amount'),
                    'totalFuelQty' => $fuelItems->sum('quantity'),

                    'totalSettlementUsedAmount' => $items->where('sourceType', 'settlement')->sum('settlementUsedTotal'),
                    'totalSettlementReturnAmount' => $items->where('sourceType', 'settlement')->sum('settlementReturnAmount'),
                    'totalSettlementPayableAmount' => $items->where('sourceType', 'settlement')->sum('settlementPayableAmount'),

                    'totalCashReturnReceived' => $items->where('sourceType', 'settlement')->sum('cashReturnReceived'),
                    'totalCashPaidToDriver' => $items->where('sourceType', 'settlement')->sum('cashPaidToDriver'),

                ];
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

    private function fuelNameExpression(): string
    {
        if (Schema::hasColumn('fuels', 'name')) {
            return 'fuel."name"';
        }

        if (Schema::hasColumn('fuels', 'fuelName')) {
            return 'fuel."fuelName"';
        }

        if (Schema::hasColumn('fuels', 'fuel_name')) {
            return 'fuel."fuel_name"';
        }

        return "'Fuel'::text";
    }
}