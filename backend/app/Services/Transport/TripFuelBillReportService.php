<?php

namespace App\Services\Transport;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TripFuelBillReportService
{
    public function report(array $filters): array
    {
        $fuelType = $this->normalizeFuelReportType($filters['fuelType'] ?? 'all');

        $insideRows = collect();
        $outsideRows = collect();

        if ($fuelType === 'all' || $fuelType === 'inside_fuel') {
            $insideRows = $this->getInsideFuelRows($filters);
        }

        if ($fuelType === 'all' || $fuelType === 'outside_fuel') {
            $outsideRows = $this->getOutsideFuelRows($filters);
        }

        $allRows = collect()
            ->merge($insideRows)
            ->merge($outsideRows)
            ->unique(fn ($row) => ($row['sourceType'] ?? '') . '-' . ($row['id'] ?? ''))
            ->sortByDesc(function ($row) {
                return ($row['fuelDate'] ?? '0000-00-00') . '-' . str_pad((string) ($row['id'] ?? 0), 10, '0', STR_PAD_LEFT);
            })
            ->values();

        // $data = $this->vehicleWiseData($allRows);
            $vehicleIds = $allRows
            ->pluck('vehicleId')
            ->filter()
            ->unique()
            ->values()
            ->all();
            $kmplByVehicle = $this->getLatestActiveKmplRows($vehicleIds)
                ->keyBy('vehicleId');

                // vehicle wise draft / inTransit trip count
        $tripStatusByVehicle = $this->getVehicleTripStatusCounts($filters, $vehicleIds)
        ->keyBy('vehicleId');

        $data = $this->vehicleWiseData($allRows, $kmplByVehicle, $tripStatusByVehicle);

        return [
            'success' => true,
            'message' => 'Vehicle wise fuel report loaded successfully.',
            'fuelType' => $fuelType,
            'summary' => $this->summary($data, $allRows),
            'sourceSummary' => $this->sourceSummary($allRows),
            'data' => $data,
            'meta' => [
                'totalVehicles' => $data->count(),
                'totalRows' => $allRows->count(),
                'pagination' => false,
            ],
        ];
    }

    // private function vehicleWiseData(Collection $rows): Collection
    private function vehicleWiseData(Collection $rows, Collection $kmplByVehicle, Collection $tripStatusByVehicle): Collection    {
        return $rows
            ->groupBy(function ($row) {
                $vehicleId = $row['vehicleId'] ?? null;

                if ($vehicleId) {
                    return 'vehicle_' . $vehicleId;
                }

                return 'outside_vehicle_' . strtolower((string) ($row['vehicleNo'] ?? $row['outsideVehicleNo'] ?? 'no_vehicle'));
            })
            ->map(function ($items) use ($kmplByVehicle, $tripStatusByVehicle) {
                $first = $items->first();

                $vehicleId = $first['vehicleId'] ?? null;

                $kmplInfo = $vehicleId && $kmplByVehicle->has((int) $vehicleId)
                    ? [$kmplByVehicle->get((int) $vehicleId)]
                    : [];

                $statusCounts = $vehicleId && $tripStatusByVehicle->has((int) $vehicleId)
                ? $tripStatusByVehicle->get((int) $vehicleId)
                : $this->emptyVehicleTripStatusCounts();

                $insideItems = $items->where('sourceType', 'inside_fuel')->values();
                $outsideItems = $items->where('sourceType', 'outside_fuel')->values();

                $insideQty = $insideItems->sum('fuelQty');
                $insideCost = $insideItems->sum('totalAmount');

                $outsideQty = $outsideItems->sum('fuelQty');
                $outsideCost = $outsideItems->sum('totalAmount');

                return [
                    'vehicleId' => $first['vehicleId'] ?? null,
                    'vehicleNo' => $first['vehicleNo'] ?? null,
                    'outsideVehicleNo' => $first['outsideVehicleNo'] ?? null,
                    'vehicleArrangement' => $first['vehicleArrangement'] ?? null,

                    'companyId' => $first['companyId'] ?? null,
                    'companyName' => $first['companyName'] ?? null,

                    'draft' => $statusCounts['draft'] ?? 0,
                    'inTransit' => $statusCounts['inTransit'] ?? 0,

                    'kmplInfo' => $kmplInfo,

                    'rowCount' => $items->count(),
                    'tripCount' => $items->pluck('tripId')->filter()->unique()->count(),
                    'driverCount' => $items->pluck('driverId')->filter()->unique()->count(),

                    'details' => [
                        'insideFuel' => [
                            'rowCount' => $insideItems->count(),
                            'tripCount' => $insideItems->pluck('tripId')->filter()->unique()->count(),
                            'driverCount' => $insideItems->pluck('driverId')->filter()->unique()->count(),
                            'totalQty' => round($insideQty, 2),
                            'totalAmount' => round($insideCost, 2),
                            'productSummary' => $this->productSummary($insideItems),
                            'stationSummary' => $this->stationSummary($insideItems),

                            'fuelSummary' => $insideItems->values(),
                        ],

                        'outsideFuel' => [
                            'rowCount' => $outsideItems->count(),
                            'tripCount' => $outsideItems->pluck('tripId')->filter()->unique()->count(),
                            'driverCount' => $outsideItems->pluck('driverId')->filter()->unique()->count(),
                            'totalQty' => round($outsideQty, 2),
                            'totalAmount' => round($outsideCost, 2),

                            // outside fuel এ product/station নেই
                            'productSummary' => [],
                            'stationSummary' => [],

                            // outside detail rows
                            'fuelSummary' => $outsideItems->values(),
                        ],
                    ],

                    'totals' => [
                        'insideFuelQty' => round($insideQty, 2),
                        'insideFuelCost' => round($insideCost, 2),

                        'outsideFuelQty' => round($outsideQty, 2),
                        'outsideFuelCost' => round($outsideCost, 2),

                        'totalFuelQty' => round($insideQty + $outsideQty, 2),
                        'totalFuelCost' => round($insideCost + $outsideCost, 2),

                        // vehicle wise unique trip odometer total
                        'totalOdometer' => $this->totalOdometer($items),
                    ],
                ];
            })
            ->sortByDesc(fn ($row) => $row['totals']['totalFuelCost'] ?? 0)
            ->values();
    }

    private function getInsideFuelRows(array $filters): Collection
    {
        if (!Schema::hasTable('t_fuel_issues')) {
            return collect();
        }

        $query = DB::table('t_fuel_issues as f')
            ->leftJoin('t_trips as t', 't.id', '=', 'f.trip_id')
            ->leftJoin('companies as c', function ($join) {
                $join->on('c.id', '=', DB::raw('t."companyId"'));
            })
            ->leftJoin('t_vehicles as v', 'v.id', '=', 'f.vehicle_id')
            ->leftJoin('sales_employees_flat as d_id', 'd_id.id', '=', 'f.driver_id')
            ->leftJoin('sales_employees_flat as d_eid', function ($join) {
                $join->on(DB::raw('d_eid."employeeId"'), '=', 'f.driver_id');
            })
            ->leftJoin('dealers as sup', function ($join) {
                $join->on('sup.id', '=', DB::raw('t."supplierId"'));
            })
            ->leftJoin('products as pr', 'pr.id', '=', 'f.product_id')
            ->leftJoin('sectors as station', 'station.id', '=', 'f.station_id')
            ->whereNull('t.deleted_at')
            // ->whereRaw("LOWER(COALESCE(t.status, '')) = ?", ['delivered'])
            ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('delivered', 'settled')")
            ->whereRaw("LOWER(COALESCE(f.status, '')) IN ('valid', 'settled')");

        $this->applyFuelDateFilter($query, 'f.issue_date', $filters);
        $this->applyInsideCommonFilters($query, $filters);

        return $query
            ->selectRaw("'inside_fuel' as \"sourceType\"")
            ->selectRaw("'Inside Fuel' as \"sourceLabel\"")
            ->selectRaw('f.id as "id"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.issue_date as "fuelDate"')
            ->selectRaw('f.issue_voucher as "voucherNo"')
            ->selectRaw('f.product_id as "productId"')
            ->selectRaw('COALESCE(pr."productName", CONCAT(\'Product ID: \', f.product_id::text)) as "productName"')
            ->selectRaw('f.quantity as "fuelQty"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.total_cost as "totalAmount"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.issue_type as "issueType"')
            ->selectRaw('NULL::text as "paymentSource"')
            ->selectRaw('f.station_id as "stationId"')
            ->selectRaw('station.name as "stationName"')
            ->selectRaw('f.remarks as "note"')
            ->selectRaw('f.status as "status"')
            ->selectRaw($this->tripSelects())
            ->orderBy('f.issue_date')
            ->get()
            ->map(fn ($row) => $this->formatFuelRow($row));
    }

    private function getOutsideFuelRows(array $filters): Collection
    {
        if (!Schema::hasTable('trip_fuel_details')) {
            return collect();
        }

        $stationIds = $this->normalizeIds($filters['stationIds'] ?? null);

        if (!empty($stationIds)) {
            return collect();
        }

        $query = DB::table('trip_fuel_details as f')
            ->leftJoin('t_trips as t', 't.id', '=', 'f.trip_id')
            ->leftJoin('companies as c', function ($join) {
                $join->on('c.id', '=', DB::raw('t."companyId"'));
            })
            ->leftJoin('t_vehicles as v', 'v.id', '=', 'f.vehicle_id')
            ->leftJoin('sales_employees_flat as d_id', 'd_id.id', '=', 'f.driver_id')
            ->leftJoin('sales_employees_flat as d_eid', function ($join) {
                $join->on(DB::raw('d_eid."employeeId"'), '=', 'f.driver_id');
            })
            ->leftJoin('dealers as sup', function ($join) {
                $join->on('sup.id', '=', DB::raw('t."supplierId"'));
            })
            ->leftJoin('t_fuels as tf', 'tf.id', '=', 'f.fuel_id')
            ->whereNull('t.deleted_at')
            // ->whereRaw("LOWER(COALESCE(t.status, '')) = ?", ['delivered'])
            ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('delivered', 'settled')")
            ->whereRaw("LOWER(COALESCE(f.status, '')) IN ('approved', 'settled')");

        if (Schema::hasColumn('trip_fuel_details', 'deleted_at')) {
            $query->whereNull('f.deleted_at');
        }

        $this->applyFuelDateFilter($query, 'f.fuel_date', $filters);
        $this->applyOutsideCommonFilters($query, $filters);

        return $query
            ->selectRaw("'outside_fuel' as \"sourceType\"")
            ->selectRaw("'Outside Fuel' as \"sourceLabel\"")
            ->selectRaw('f.id as "id"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.fuel_date as "fuelDate"')
            ->selectRaw('f.voucher_no as "voucherNo"')
            ->selectRaw('f.fuel_id as "fuelId"')
            ->selectRaw('COALESCE(tf.fuel_name, CONCAT(\'Fuel ID: \', f.fuel_id::text)) as "fuelName"')
            ->selectRaw('f.fuel_qty as "fuelQty"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.total_amount as "totalAmount"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.source_type as "issueType"')
            ->selectRaw('f.payment_source as "paymentSource"')
            ->selectRaw('NULL::bigint as "stationId"')
            ->selectRaw('NULL::text as "stationName"')
            ->selectRaw('f.note as "note"')
            ->selectRaw('f.status as "status"')
            ->selectRaw($this->tripSelects())
            ->orderBy('f.fuel_date')
            ->get()
            ->map(fn ($row) => $this->formatFuelRow($row));
    }

    private function tripSelects(): string
    {
        return '
            t."companyId" as "companyId",
            c."nameEn" as "companyName",

            t."tripType" as "tripType",
            t."voucherNumber" as "tripVoucherNo",
            t."challanNumber" as "challanNumber",
            t."tripTitle" as "tripTitle",
            t."orderNo" as "orderNo",
            t."startDateTime" as "startDateTime",
            t."unloadDateTime" as "unloadDateTime",
            t."status" as "tripStatus",
            t."odometerStart" as "odometerStart",
            t."odometerEnd" as "odometerEnd",

            t."vehicleArrangement" as "vehicleArrangement",
            COALESCE(v."tVehicleNo", t."vehicleNumber") as "vehicleNo",
            t."vehicleNumber" as "outsideVehicleNo",

            COALESCE(d_id."employeeName", d_eid."employeeName") as "driverName",

            t."customerId" as "customerId",
            t."customerName" as "customerName",

            t."supplierId" as "supplierId",
            sup."tradeName" as "supplierName",

            t."goods" as "goods",
            t."qty" as "tripQty"
        ';
    }

    private function formatFuelRow($row): array
    {
        $base = [
            'sourceType' => $row->sourceType,
            'sourceLabel' => $row->sourceLabel,
            'id' => (int) $row->id,

            'fuelDate' => $row->fuelDate,
            'voucherNo' => $row->voucherNo,

            'fuelQty' => $this->toFloat($row->fuelQty),
            'unitPrice' => $this->toFloat($row->unitPrice),
            'totalAmount' => $this->toFloat($row->totalAmount),
            'odometer' => $this->toFloat($row->odometer),

            'issueType' => $row->issueType,
            'paymentSource' => $row->paymentSource,

            'stationId' => $row->stationId,
            'stationName' => $row->stationName,

            'note' => $row->note,
            'status' => $row->status,

            'tripId' => (int) $row->tripId,
            'tripCode' => 'TP-' . str_pad((string) $row->tripId, 4, '0', STR_PAD_LEFT),
            'tripVoucherNo' => $row->tripVoucherNo,
            'challanNumber' => $row->challanNumber,
            'tripTitle' => $row->tripTitle,
            'tripType' => $row->tripType,
            'tripStatus' => $row->tripStatus,
            'odometerStart' => $this->toFloat($row->odometerStart),
            'odometerEnd' => $this->toFloat($row->odometerEnd),
            'tripOdometer' => $this->tripOdometer($row->odometerStart, $row->odometerEnd),
            'orderNo' => $row->orderNo,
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

            'customerId' => $row->customerId,
            'customerName' => $row->customerName,

            'supplierId' => $row->supplierId,
            'supplierName' => $row->supplierName,

            'goods' => $row->goods,
            'tripQty' => $this->toFloat($row->tripQty),
        ];

        if ($row->sourceType === 'inside_fuel') {
            return array_merge([
                'productId' => $row->productId,
                'productName' => $row->productName,
            ], $base);
        }

        return array_merge([
            'fuelId' => $row->fuelId,
            'fuelName' => $row->fuelName,
        ], $base);
    }

    private function applyInsideCommonFilters($query, array $filters): void
    {
        $this->whereIds($query, 'f.trip_id', $filters['tripIds'] ?? null);
        $this->whereIds($query, 'f.vehicle_id', $filters['vehicleIds'] ?? null);
        $this->whereIds($query, 'f.driver_id', $filters['driverIds'] ?? null);

        $this->whereIds($query, 'f.product_id', $filters['productIds'] ?? null);

        if (empty($this->normalizeIds($filters['productIds'] ?? null))) {
            $this->whereIds($query, 'f.product_id', $filters['fuelIds'] ?? null);
        }

        $this->whereIds($query, 'f.station_id', $filters['stationIds'] ?? null);

        $this->applyTripFiltersAndSearch($query, $filters, true);
    }

    private function applyOutsideCommonFilters($query, array $filters): void
    {
        $this->whereIds($query, 'f.trip_id', $filters['tripIds'] ?? null);
        $this->whereIds($query, 'f.vehicle_id', $filters['vehicleIds'] ?? null);
        $this->whereIds($query, 'f.driver_id', $filters['driverIds'] ?? null);
        $this->whereIds($query, 'f.fuel_id', $filters['fuelIds'] ?? null);

        $this->applyTripFiltersAndSearch($query, $filters, false);
    }

    private function applyTripFiltersAndSearch($query, array $filters, bool $insideFuel): void
    {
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

            $query->where(function ($q) use ($like, $insideFuel) {
                $q->whereRaw('LOWER(COALESCE(t."tripTitle", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."voucherNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."challanNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."tVehicleNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."vehicleNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(d_id."employeeName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(d_eid."employeeName", \'\')) LIKE ?', [$like]);

                if ($insideFuel) {
                    $q->orWhereRaw('LOWER(COALESCE(pr."productName", \'\')) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(COALESCE(station.name, \'\')) LIKE ?', [$like]);
                } else {
                    $q->orWhereRaw('LOWER(COALESCE(tf.fuel_name, \'\')) LIKE ?', [$like]);
                }
            });
        }
    }

    private function applyFuelDateFilter($query, string $dateColumn, array $filters): void
    {
        $startDate = $filters['startDate'] ?? null;
        $endDate = $filters['endDate'] ?? null;

        if ($startDate && $endDate) {
            $query->whereRaw($dateColumn . '::date BETWEEN ? AND ?', [$startDate, $endDate]);
        } elseif ($startDate) {
            $query->whereRaw($dateColumn . '::date >= ?', [$startDate]);
        } elseif ($endDate) {
            $query->whereRaw($dateColumn . '::date <= ?', [$endDate]);
        }
    }

    private function summary(Collection $data, Collection $allRows): array
    {
        return [
            'totalVehicles' => $data->count(),
            'totalTrips' => $allRows->pluck('tripId')->filter()->unique()->count(),
            'totalRows' => $allRows->count(),

            'totalInsideFuelRows' => $allRows->where('sourceType', 'inside_fuel')->count(),
            'totalInsideFuelQty' => round($allRows->where('sourceType', 'inside_fuel')->sum('fuelQty'), 2),
            'totalInsideFuelCost' => round($allRows->where('sourceType', 'inside_fuel')->sum('totalAmount'), 2),

            'totalOutsideFuelRows' => $allRows->where('sourceType', 'outside_fuel')->count(),
            'totalOutsideFuelQty' => round($allRows->where('sourceType', 'outside_fuel')->sum('fuelQty'), 2),
            'totalOutsideFuelCost' => round($allRows->where('sourceType', 'outside_fuel')->sum('totalAmount'), 2),

            'totalFuelQty' => round($allRows->sum('fuelQty'), 2),
            'totalFuelCost' => round($allRows->sum('totalAmount'), 2),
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
                    'vehicleCount' => $items->pluck('vehicleId')->filter()->unique()->count(),
                    'tripCount' => $items->pluck('tripId')->filter()->unique()->count(),
                    'driverCount' => $items->pluck('driverId')->filter()->unique()->count(),
                    'totalQty' => round($items->sum('fuelQty'), 2),
                    'totalAmount' => round($items->sum('totalAmount'), 2),
                ];
            })
            ->values();
    }

    private function productSummary(Collection $rows): Collection
    {
        return $rows
            ->groupBy('productId')
            ->map(function ($items, $productId) {
                return [
                    'productId' => $productId,
                    'productName' => $items->first()['productName'] ?? null,
                    'rowCount' => $items->count(),
                    'totalQty' => round($items->sum('fuelQty'), 2),
                    'totalAmount' => round($items->sum('totalAmount'), 2),
                ];
            })
            ->values();
    }

    private function stationSummary(Collection $rows): Collection
    {
        return $rows
            ->whereNotNull('stationId')
            ->groupBy('stationId')
            ->map(function ($items, $stationId) {
                return [
                    'stationId' => $stationId,
                    'stationName' => $items->first()['stationName'] ?? null,
                    'rowCount' => $items->count(),
                    'totalQty' => round($items->sum('fuelQty'), 2),
                    'totalAmount' => round($items->sum('totalAmount'), 2),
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

    private function normalizeFuelReportType(mixed $value): string
    {
        $value = strtolower(trim((string) $value));

        return match ($value) {
            'inside', 'inside fuel', 'inside_fuel' => 'inside_fuel',
            'outside', 'outside fuel', 'outside_fuel' => 'outside_fuel',
            default => 'all',
        };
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

    private function tripOdometer(mixed $start, mixed $end): float
{
    $start = $this->toFloat($start);
    $end = $this->toFloat($end);

    if ($end <= 0 || $start <= 0 || $end < $start) {
        return 0;
    }

    return round($end - $start, 2);
}

private function totalOdometer(Collection $items): float
{
    return round(
        $items
            ->filter(fn ($row) => !empty($row['tripId']))
            ->groupBy('tripId')
            ->map(function ($tripRows) {
                $first = $tripRows->first();

                return $this->tripOdometer(
                    $first['odometerStart'] ?? 0,
                    $first['odometerEnd'] ?? 0
                );
            })
            ->sum(),
        2
    );
}

private function getLatestActiveKmplRows(array $vehicleIds): Collection
{
    if (
        empty($vehicleIds) ||
        !Schema::hasTable('t_vehicle_kmpl_sets')
    ) {
        return collect();
    }

    $sets = DB::table('t_vehicle_kmpl_sets as ks')
        ->leftJoin('t_vehicles as v', 'v.id', '=', 'ks.vehicle_id')
        ->whereIn('ks.vehicle_id', $vehicleIds)
        ->whereRaw("LOWER(COALESCE(ks.status, '')) = ?", ['active'])
        ->selectRaw('ks.id as "id"')
        ->selectRaw('ks.vehicle_id as "vehicleId"')
        ->selectRaw('ks.company_id as "companyId"')
        ->selectRaw('ks.record_date as "recordDate"')
        ->selectRaw('ks.employee_id as "employeeId"')
        ->selectRaw('ks.remarks as "remarks"')
        ->selectRaw('ks.status as "status"')
        ->selectRaw('v."tVehicleNo" as "vehicleNo"')
        ->orderByDesc('ks.record_date')
        ->orderByDesc('ks.id')
        ->get()
        ->groupBy('vehicleId')
        ->map(fn ($items) => $items->first())
        ->values();

    if ($sets->isEmpty()) {
        return collect();
    }

    $setIds = $sets
        ->pluck('id')
        ->filter()
        ->unique()
        ->values()
        ->all();

    $detailsBySet = collect();

    if (!empty($setIds) && Schema::hasTable('t_vehicle_kmpl_details')) {
        $detailsBySet = DB::table('t_vehicle_kmpl_details as kd')
            ->whereIn('kd.kmpl_set_id', $setIds)
            ->selectRaw('kd.id as "id"')
            ->selectRaw('kd.kmpl_set_id as "kmplSetId"')
            ->selectRaw('kd.fuel_type as "fuelType"')
            ->selectRaw('kd.standard_kmpl as "standardKmpl"')
            ->selectRaw('kd.is_active as "isActive"')
            ->orderBy('kd.id')
            ->get()
            ->groupBy('kmplSetId');
    }

    return $sets->map(function ($set) use ($detailsBySet) {
        $details = $detailsBySet->get($set->id, collect());

        return [
            'id' => (int) $set->id,
            'vehicleId' => (int) $set->vehicleId,
            'vehicleNo' => $set->vehicleNo,
            'companyId' => $set->companyId,
            'record_date' => $set->recordDate,
            'employeeId' => $set->employeeId,
            'remarks' => $set->remarks,
            'status' => $set->status,

            'fuelInfo' => $details->map(function ($detail) {
                return [
                    'id' => (int) $detail->id,
                    'fuel_type' => $detail->fuelType,
                    'standard_kmpl' => $this->toFloat($detail->standardKmpl),
                    'is_active' => (bool) $detail->isActive,
                ];
            })->values(),
        ];
    })->values();
}

private function getVehicleTripStatusCounts(array $filters, array $vehicleIds): Collection
{
    if (empty($vehicleIds) || !Schema::hasTable('t_trips')) {
        return collect();
    }

    $query = DB::table('t_trips as t')
        ->whereNull('t.deleted_at')
        ->whereIn(DB::raw('t."vehicleId"'), $vehicleIds)
        ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('draft', 'intransit')");

    /*
     |--------------------------------------------------------------------------
     | Same trip level filters
     |--------------------------------------------------------------------------
     */
    $this->whereIds($query, 't.id', $filters['tripIds'] ?? null);
    $this->whereIds($query, 't."vehicleId"', $filters['vehicleIds'] ?? null);
    $this->whereIds($query, 't."driverId"', $filters['driverIds'] ?? null);

    $this->whereIds($query, 't."companyId"', $filters['companyIds'] ?? null);
    $this->whereIds($query, 't."supplierId"', $filters['vendorIds'] ?? null);
    $this->whereIds($query, 't."customerId"', $filters['customerIds'] ?? null);

    $startDate = $filters['startDate'] ?? null;
    $endDate = $filters['endDate'] ?? null;

    if ($startDate && $endDate) {
        $query->whereRaw('t."startDateTime"::date BETWEEN ? AND ?', [$startDate, $endDate]);
    } elseif ($startDate) {
        $query->whereRaw('t."startDateTime"::date >= ?', [$startDate]);
    } elseif ($endDate) {
        $query->whereRaw('t."startDateTime"::date <= ?', [$endDate]);
    }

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

        $query->leftJoin('t_vehicles as v_status', 'v_status.id', '=', DB::raw('t."vehicleId"'))
            ->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(COALESCE(t."tripTitle", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."voucherNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."challanNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v_status."tVehicleNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(t."vehicleNumber", \'\')) LIKE ?', [$like]);
            });
    }

    $rows = $query
        ->selectRaw('t."vehicleId" as "vehicleId"')
        ->selectRaw("LOWER(COALESCE(t.status, '')) as status")
        ->selectRaw('COUNT(*) as total')
        ->groupByRaw('t."vehicleId"')
        ->groupByRaw("LOWER(COALESCE(t.status, ''))")
        ->get();

    return $rows
        ->groupBy('vehicleId')
        ->map(function ($items, $vehicleId) {
            $counts = $this->emptyVehicleTripStatusCounts();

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

            return array_merge([
                'vehicleId' => (int) $vehicleId,
            ], $counts);
        })
        ->values();
}

private function emptyVehicleTripStatusCounts(): array
{
    return [
        'draft' => 0,
        'inTransit' => 0,
    ];
}
}