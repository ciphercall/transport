<?php

namespace App\Services\Transport;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TripOutsideFuelExpenseReportService
{
    public function report(array $filters): array
    {
        $rows = $this->getOutsideFuelRows($filters)
            ->map(fn ($row) => $this->formatRow($row))
            ->values();

        /*
         |--------------------------------------------------------------------------
         | Main Structure
         |--------------------------------------------------------------------------
         | Main: Expense/Fuel group
         |   -> tripSummary
         |       -> fuelDetails
         */
        $data = $this->expenseWiseData($rows);

        return [
            'success' => true,
            'message' => 'Outside fuel expense report loaded successfully.',
            'summary' => $this->summary($data, $rows),
            'data' => $data,
            'meta' => [
                'totalGroups' => $data->count(),
                'totalTrips' => $rows->pluck('tripId')->unique()->count(),
                'totalRows' => $rows->count(),
                'pagination' => false,
            ],
        ];
    }

    private function getOutsideFuelRows(array $filters): Collection
    {
        if (!Schema::hasTable('trip_fuel_details') || !Schema::hasTable('t_trips')) {
            return collect();
        }

        $query = DB::table('trip_fuel_details as f')
            ->leftJoin('t_trips as t', 't.id', '=', 'f.trip_id')
            ->leftJoin('companies as c', 'c.id', '=', 't.companyId')
            ->leftJoin('t_vehicles as v', 'v.id', '=', 'f.vehicle_id')

            ->leftJoin('sales_employees_flat as d_id', 'd_id.id', '=', 'f.driver_id')
            ->leftJoin('sales_employees_flat as d_eid', 'd_eid.employeeId', '=', 'f.driver_id')

            ->leftJoin('sales_employees_flat as h_id', 'h_id.id', '=', 't.helperId')
            ->leftJoin('sales_employees_flat as h_eid', 'h_eid.employeeId', '=', 't.helperId')

            ->leftJoin('dealers as sup', 'sup.id', '=', 't.supplierId')
            ->leftJoin('account_ledger_name as head', 'head.id', '=', 'f.head_id')

            /*
             |--------------------------------------------------------------------------
             | Main fixed conditions
             |--------------------------------------------------------------------------
             | 1. Only delivered trip
             | 2. Only approved outside fuel
             */
            ->whereNull('t.deleted_at')
            ->whereRaw("LOWER(COALESCE(t.status, '')) = ?", ['delivered'])
            ->whereRaw("LOWER(COALESCE(f.status, '')) = ?", ['approved']);

        if (Schema::hasColumn('trip_fuel_details', 'deleted_at')) {
            $query->whereNull('f.deleted_at');
        }

        if (Schema::hasTable('t_fuels')) {
            $query->leftJoin('t_fuels as fuel', 'fuel.id', '=', 'f.fuel_id');
        }

        $this->applyDateFilter($query, $filters);
        $this->applyCommonFilters($query, $filters);

        return $query
            ->selectRaw("'outside_fuel' as \"sourceType\"")
            ->selectRaw("'Outside Fuel Expense' as \"sourceLabel\"")

            // Fuel row info
            ->selectRaw('f.id as "fuelRowId"')
            ->selectRaw('f.voucher_no as "voucherNo"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.head_id as "headId"')
            ->selectRaw($this->ledgerNameExpression('head') . ' as "headName"')
            ->selectRaw('f.fuel_id as "fuelId"')
            ->selectRaw($this->fuelNameExpression() . ' as "fuelName"')
            ->selectRaw('f.fuel_date as "fuelDate"')
            ->selectRaw('f.fuel_qty as "fuelQty"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.total_amount as "totalAmount"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.source_type as "sourceTypeName"')
            ->selectRaw('f.payment_source as "paymentSource"')
            ->selectRaw('f.note as "note"')
            ->selectRaw('f.status as "fuelStatus"')
            ->selectRaw('f."crBy" as "createdBy"')
            ->selectRaw('f."appBy" as "approvedBy"')
            ->selectRaw('f.created_at as "createdAt"')
            ->selectRaw('f.updated_at as "updatedAt"')
            ->selectRaw('f.settlement_id as "settlementId"')
            ->selectRaw('f.settled_at as "settledAt"')

            // Trip info
            ->selectRaw('t."companyId" as "companyId"')
            ->selectRaw('c."nameEn" as "companyName"')
            ->selectRaw('t."tripType" as "tripType"')
            ->selectRaw('t."voucherNumber" as "tripVoucherNo"')
            ->selectRaw('t."challanNumber" as "challanNumber"')
            ->selectRaw('t."tripTitle" as "tripTitle"')
            ->selectRaw('t."orderNo" as "orderNo"')
            ->selectRaw('t."startDateTime" as "startDateTime"')
            ->selectRaw('t."unloadDateTime" as "unloadDateTime"')
            ->selectRaw('t.status as "tripStatus"')
            ->selectRaw('t."vehicleArrangement" as "vehicleArrangement"')
            ->selectRaw('COALESCE(v."tVehicleNo", t."vehicleNumber") as "vehicleNo"')
            ->selectRaw('t."vehicleNumber" as "outsideVehicleNo"')
            ->selectRaw('COALESCE(d_id."employeeName", d_eid."employeeName") as "driverName"')
            ->selectRaw('COALESCE(h_id."employeeName", h_eid."employeeName") as "helperName"')
            ->selectRaw('t."customerId" as "customerId"')
            ->selectRaw('t."customerName" as "customerName"')
            ->selectRaw('t."supplierId" as "supplierId"')
            ->selectRaw('sup."tradeName" as "supplierName"')
            ->selectRaw('t.goods as "goods"')
            ->selectRaw('t.qty as "tripQty"')
            ->orderBy('f.fuel_date')
            ->orderBy('f.id')
            ->get();
    }

    private function expenseWiseData(Collection $rows): Collection
    {
        return $rows
            ->groupBy(function ($row) {
                /*
                 |--------------------------------------------------------------------------
                 | Main group key
                 |--------------------------------------------------------------------------
                 | Same head + same fuel + same source/payment group একসাথে থাকবে.
                 */
                return implode('|', [
                    $row['headId'] ?? 'no_head',
                    $row['fuelId'] ?? 'no_fuel',
                    $row['sourceTypeName'] ?? 'no_source',
                    $row['paymentSource'] ?? 'no_payment',
                ]);
            })
            ->map(function ($items) {
                $first = $items->first();

                $totalQty = $items->sum('fuelQty');
                $totalAmount = $items->sum('totalAmount');

                return [
                    'headId' => $first['headId'] ?? null,
                    'headName' => $first['headName'] ?? null,

                    'fuelId' => $first['fuelId'] ?? null,
                    'fuelName' => $first['fuelName'] ?? null,

                    'sourceType' => $first['sourceType'] ?? 'outside_fuel',
                    'sourceLabel' => $first['sourceLabel'] ?? 'Outside Fuel Expense',
                    'sourceTypeName' => $first['sourceTypeName'] ?? null,
                    'paymentSource' => $first['paymentSource'] ?? null,

                    'rowCount' => $items->count(),
                    'totalTrips' => $items->pluck('tripId')->unique()->count(),
                    'totalVehicles' => $items->pluck('vehicleId')->unique()->count(),
                    'totalDrivers' => $items->pluck('driverId')->unique()->count(),

                    'totalFuelQty' => round($totalQty, 2),
                    'totalAmount' => round($totalAmount, 2),
                    'averageRate' => $totalQty > 0 ? round($totalAmount / $totalQty, 2) : 0,

                    'tripSummary' => $this->tripSummary($items),
                ];
            })
            ->sortByDesc(fn ($row) => $row['totalAmount'] ?? 0)
            ->values();
    }

    private function tripSummary(Collection $items): Collection
    {
        return $items
            ->groupBy('tripId')
            ->map(function ($tripItems, $tripId) {
                $first = $tripItems->first();

                $totalQty = $tripItems->sum('fuelQty');
                $totalAmount = $tripItems->sum('totalAmount');

                return [
                    'tripId' => (int) $tripId,
                    'tripCode' => 'TP-' . str_pad((string) $tripId, 4, '0', STR_PAD_LEFT),
                    'tripVoucherNo' => $first['tripVoucherNo'] ?? null,
                    'challanNumber' => $first['challanNumber'] ?? null,
                    'orderNo' => $first['orderNo'] ?? null,
                    'tripTitle' => $first['tripTitle'] ?? null,
                    'tripType' => $first['tripType'] ?? null,
                    'tripStatus' => $first['tripStatus'] ?? null,
                    'startDateTime' => $first['startDateTime'] ?? null,
                    'unloadDateTime' => $first['unloadDateTime'] ?? null,

                    'companyId' => $first['companyId'] ?? null,
                    'companyName' => $first['companyName'] ?? null,

                    'vehicleArrangement' => $first['vehicleArrangement'] ?? null,
                    'vehicleId' => $first['vehicleId'] ?? null,
                    'vehicleNo' => $first['vehicleNo'] ?? null,
                    'outsideVehicleNo' => $first['outsideVehicleNo'] ?? null,

                    'driverId' => $first['driverId'] ?? null,
                    'driverName' => $first['driverName'] ?? null,
                    'helperName' => $first['helperName'] ?? null,

                    'customerId' => $first['customerId'] ?? null,
                    'customerName' => $first['customerName'] ?? null,

                    'supplierId' => $first['supplierId'] ?? null,
                    'supplierName' => $first['supplierName'] ?? null,

                    'goods' => $first['goods'] ?? null,
                    'tripQty' => $first['tripQty'] ?? 0,

                    'rowCount' => $tripItems->count(),
                    'totalFuelQty' => round($totalQty, 2),
                    'totalAmount' => round($totalAmount, 2),
                    'averageRate' => $totalQty > 0 ? round($totalAmount / $totalQty, 2) : 0,

                    /*
                     |--------------------------------------------------------------------------
                     | Only fuel row details here
                     |--------------------------------------------------------------------------
                     | এখানে full trip info repeat করা হয়নি, কারণ trip info already parent tripSummary-তে আছে.
                     */
                    'fuelDetails' => $tripItems
                        ->map(fn ($row) => $this->fuelDetailOnly($row))
                        ->values(),
                ];
            })
            ->sortByDesc(fn ($row) => $row['startDateTime'] ?? '')
            ->values();
    }

    private function fuelDetailOnly(array $row): array
    {
        return [
            'fuelRowId' => $row['fuelRowId'] ?? null,
            'voucherNo' => $row['voucherNo'] ?? null,
            'fuelDate' => $row['fuelDate'] ?? null,

            'fuelId' => $row['fuelId'] ?? null,
            'fuelName' => $row['fuelName'] ?? null,

            'fuelQty' => $row['fuelQty'] ?? 0,
            'unitPrice' => $row['unitPrice'] ?? 0,
            'totalAmount' => $row['totalAmount'] ?? 0,
            'odometer' => $row['odometer'] ?? 0,

            'headId' => $row['headId'] ?? null,
            'headName' => $row['headName'] ?? null,

            'sourceTypeName' => $row['sourceTypeName'] ?? null,
            'paymentSource' => $row['paymentSource'] ?? null,
            'note' => $row['note'] ?? null,
            'fuelStatus' => $row['fuelStatus'] ?? null,

            'settlementId' => $row['settlementId'] ?? null,
            'settledAt' => $row['settledAt'] ?? null,

            'createdBy' => $row['createdBy'] ?? null,
            'approvedBy' => $row['approvedBy'] ?? null,
            'createdAt' => $row['createdAt'] ?? null,
            'updatedAt' => $row['updatedAt'] ?? null,
        ];
    }

    private function formatRow($row): array
    {
        return [
            'sourceType' => $row->sourceType,
            'sourceLabel' => $row->sourceLabel,

            'fuelRowId' => (int) $row->fuelRowId,
            'voucherNo' => $row->voucherNo,
            'fuelDate' => $row->fuelDate,
            'fuelId' => $row->fuelId,
            'fuelName' => $row->fuelName,

            'fuelQty' => $this->toFloat($row->fuelQty),
            'unitPrice' => $this->toFloat($row->unitPrice),
            'totalAmount' => $this->toFloat($row->totalAmount),
            'odometer' => $this->toFloat($row->odometer),

            'headId' => $row->headId,
            'headName' => $row->headName,

            'sourceTypeName' => $row->sourceTypeName,
            'paymentSource' => $row->paymentSource,
            'note' => $row->note,
            'fuelStatus' => $row->fuelStatus,

            'settlementId' => $row->settlementId,
            'settledAt' => $row->settledAt,

            'tripId' => (int) $row->tripId,
            'tripCode' => 'TP-' . str_pad((string) $row->tripId, 4, '0', STR_PAD_LEFT),
            'tripVoucherNo' => $row->tripVoucherNo,
            'challanNumber' => $row->challanNumber,
            'orderNo' => $row->orderNo,
            'tripTitle' => $row->tripTitle,
            'tripType' => $row->tripType,
            'tripStatus' => $row->tripStatus,
            'startDateTime' => $row->startDateTime,
            'unloadDateTime' => $row->unloadDateTime,

            'companyId' => $row->companyId,
            'companyName' => $row->companyName,

            'vehicleArrangement' => $row->vehicleArrangement,
            'vehicleId' => $row->vehicleId,
            'vehicleNo' => $row->vehicleNo,
            'outsideVehicleNo' => $row->outsideVehicleNo,

            'driverId' => $row->driverId,
            'driverName' => $row->driverName,
            'helperName' => $row->helperName,

            'customerId' => $row->customerId,
            'customerName' => $row->customerName,

            'supplierId' => $row->supplierId,
            'supplierName' => $row->supplierName,

            'goods' => $row->goods,
            'tripQty' => $this->toFloat($row->tripQty),

            'createdBy' => $row->createdBy,
            'approvedBy' => $row->approvedBy,
            'createdAt' => $row->createdAt,
            'updatedAt' => $row->updatedAt,
        ];
    }

    private function summary(Collection $data, Collection $rows): array
    {
        $totalQty = $rows->sum('fuelQty');
        $totalAmount = $rows->sum('totalAmount');

        return [
            'totalGroups' => $data->count(),
            'totalTrips' => $rows->pluck('tripId')->unique()->count(),
            'totalRows' => $rows->count(),
            'totalFuelQty' => round($totalQty, 2),
            'totalAmount' => round($totalAmount, 2),
            'averageRate' => $totalQty > 0 ? round($totalAmount / $totalQty, 2) : 0,
        ];
    }

    private function applyDateFilter($query, array $filters): void
    {
        $startDate = $filters['startDate'] ?? null;
        $endDate = $filters['endDate'] ?? null;

        if ($startDate && $endDate) {
            $query->whereRaw('f.fuel_date::date BETWEEN ? AND ?', [$startDate, $endDate]);
        } elseif ($startDate) {
            $query->whereRaw('f.fuel_date::date >= ?', [$startDate]);
        } elseif ($endDate) {
            $query->whereRaw('f.fuel_date::date <= ?', [$endDate]);
        }
    }

    private function applyCommonFilters($query, array $filters): void
    {
        $this->whereIds($query, 'f.trip_id', $filters['tripIds'] ?? null);
        $this->whereIds($query, 'f.vehicle_id', $filters['vehicleIds'] ?? null);
        $this->whereIds($query, 'f.driver_id', $filters['driverIds'] ?? null);
        $this->whereIds($query, 'f.head_id', $filters['headIds'] ?? null);
        $this->whereIds($query, 'f.fuel_id', $filters['fuelIds'] ?? null);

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

        $sourceTypes = $this->normalizeStrings($filters['sourceType'] ?? null);
        if (!empty($sourceTypes)) {
            $query->whereIn(DB::raw('LOWER(f.source_type)'), $sourceTypes);
        }

        $paymentSources = $this->normalizeStrings($filters['paymentSource'] ?? null);
        if (!empty($paymentSources)) {
            $query->whereIn(DB::raw('LOWER(f.payment_source)'), $paymentSources);
        }

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . strtolower($search) . '%';

            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(COALESCE(f.voucher_no, \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."tripTitle", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."voucherNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."challanNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."tVehicleNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."vehicleNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(d_id."employeeName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(d_eid."employeeName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(head."name", \'\')) LIKE ?', [$like]);
            });
        }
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

    private function ledgerNameExpression(string $alias): string
    {
        if (Schema::hasColumn('account_ledger_name', 'name')) {
            return "COALESCE({$alias}.\"name\", NULL)";
        }

        if (Schema::hasColumn('account_ledger_name', 'ledgerName')) {
            return "COALESCE({$alias}.\"ledgerName\", NULL)";
        }

        if (Schema::hasColumn('account_ledger_name', 'ledger_name')) {
            return "COALESCE({$alias}.\"ledger_name\", NULL)";
        }

        return 'NULL::text';
    }

    private function fuelNameExpression(): string
    {
        if (!Schema::hasTable('t_fuels')) {
            return "CONCAT('Fuel ID: ', f.fuel_id::text)";
        }

        if (Schema::hasColumn('t_fuels', 'fuel_name')) {
            return "COALESCE(fuel.\"fuel_name\", CONCAT('Fuel ID: ', f.fuel_id::text))";
        }

        if (Schema::hasColumn('t_fuels', 'name')) {
            return "COALESCE(fuel.\"name\", CONCAT('Fuel ID: ', f.fuel_id::text))";
        }

        if (Schema::hasColumn('t_fuels', 'fuelName')) {
            return "COALESCE(fuel.\"fuelName\", CONCAT('Fuel ID: ', f.fuel_id::text))";
        }

        return "CONCAT('Fuel ID: ', f.fuel_id::text)";
    }

    private function toFloat(mixed $value): float
    {
        return is_numeric($value) ? (float) $value : 0;
    }
}
