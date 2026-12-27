<?php

namespace App\Services\Transport;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class FuelIssueReportService
{
    public function report(array $filters): array
    {
        $startDate = $filters['startDate'] ?? now()->subYear()->format('Y-m-d');
        $endDate   = $filters['endDate'] ?? now()->format('Y-m-d');
        $limit     = (int) ($filters['limit'] ?? 5000);

        $groupBy = $this->resolveGroupBy($filters);

        $query = DB::table('view_t_fuels')
            ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['valid'])
            ->whereBetween('issueDate', [$startDate, $endDate]);

        $this->applyIdFilter($query, $filters, 'product_id', 'productId');
        $this->applyIdFilter($query, $filters, 'station_id', 'stationId');
        $this->applyIdFilter($query, $filters, 'trip_id', 'tripId');
        $this->applyIdFilter($query, $filters, 'vehicle_id', 'vehicleId');
        $this->applyIdFilter($query, $filters, 'driver_id', 'driverId');

        $this->applySearch($query, $filters);

        /*
        |--------------------------------------------------------------------------
        | Search wise all rows for total calculation
        |--------------------------------------------------------------------------
        | Eta pagination / limit dhore calculation korbe na.
        |--------------------------------------------------------------------------
        */
        $allRows = (clone $query)
            ->orderBy('issueDate')
            ->orderBy('tVehicleNo')
            ->orderBy('productName')
            ->get();

        /*
        |--------------------------------------------------------------------------
        | Display rows
        |--------------------------------------------------------------------------
        | Existing report safety limit thakche.
        |--------------------------------------------------------------------------
        */
        $rows = (clone $query)
            ->orderBy('issueDate')
            ->orderBy('tVehicleNo')
            ->orderBy('productName')
            ->limit($limit)
            ->get();

        $details = $rows->map(fn ($row) => $this->formatRow($row));
        $allDetails = $allRows->map(fn ($row) => $this->formatRow($row));

        /*
        |--------------------------------------------------------------------------
        | Extra info: Status, T-Odometer, KMPL, S-KMPL
        |--------------------------------------------------------------------------
        */
        $vehicleIds = $details
            ->pluck('vehicle.id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $tripIds = $details
            ->pluck('trip.id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $kmplByVehicle = $this->getLatestActiveKmplRows($vehicleIds)
            ->keyBy('vehicleId');

        $tripStatusByVehicle = $this->getVehicleTripStatusCounts($filters, $vehicleIds)
            ->keyBy('vehicleId');

        $tripInfoById = $this->getTripInfoRows($tripIds)
            ->keyBy('tripId');

        $groups = $details
            ->groupBy(fn ($row) => $this->groupKey($row, $groupBy))
            ->map(function (Collection $items, $key) use (
                $groupBy,
                $kmplByVehicle,
                $tripStatusByVehicle,
                $tripInfoById
            ) {
                $totalQty  = $items->sum('quantity');
                $totalCost = $items->sum('totalCost');

                $totalOdometer = $this->totalOdometer($items, $tripInfoById);

                $kmpl = $totalQty > 0
                    ? $this->money($totalOdometer / $totalQty)
                    : 0;

                $statusInfo = $this->groupTripStatus($items, $tripStatusByVehicle);
                $standardKmpl = $this->groupStandardKmpl($items, $kmplByVehicle);

                return [
                    'groupKey'   => $key,
                    'groupBy'    => $groupBy,
                    'groupLabel' => $this->groupLabel($items->first(), $groupBy),

                    'summary' => [
                        'totalRows'     => $items->count(),
                        'totalQuantity' => $this->money($totalQty),
                        'totalCost'     => $this->money($totalCost),
                        'avgUnitPrice'  => $totalQty > 0
                            ? $this->money($totalCost / $totalQty)
                            : 0,

                        // New fields for report table
                        'status'        => $statusInfo,
                        'statusText'    => $statusInfo['statusText'],
                        'totalOdometer' => $this->money($totalOdometer),
                        'kmpl'          => $kmpl,
                        'standardKmpl'  => $standardKmpl['value'],
                        'standardKmplText' => $standardKmpl['text'],
                        'kmplInfo'      => $standardKmpl['kmplInfo'],
                    ],

                    'details' => $items->values(),
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Search wise summary - no pagination / no limit
        |--------------------------------------------------------------------------
        */
        $allTripIds = $allDetails
            ->pluck('trip.id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $allTripInfoById = $this->getTripInfoRows($allTripIds)
            ->keyBy('tripId');

        $totalQty  = $allDetails->sum('quantity');
        $totalCost = $allDetails->sum('totalCost');
        $totalOdometer = $this->totalOdometer($allDetails, $allTripInfoById);

        return [
            'filters' => [
                'startDate'  => $startDate,
                'endDate'    => $endDate,
                'product_id' => $filters['product_id'] ?? null,
                'station_id' => $filters['station_id'] ?? null,
                'trip_id'    => $filters['trip_id'] ?? null,
                'vehicle_id' => $filters['vehicle_id'] ?? null,
                'driver_id'  => $filters['driver_id'] ?? null,
                'search'     => $filters['search'] ?? $filters['q'] ?? null,
                'status'     => 'valid',
                'group_by'   => $groupBy,
                'limit'      => $limit,
            ],

            'summary' => [
                'totalGroups'   => $groups->count(),

                // search wise, limit chara
                'totalRows'     => $allDetails->count(),
                'totalQuantity' => $this->money($totalQty),
                'totalCost'     => $this->money($totalCost),
                'avgUnitPrice'  => $totalQty > 0
                    ? $this->money($totalCost / $totalQty)
                    : 0,

                // New search wise totals
                'totalOdometer' => $this->money($totalOdometer),
                'kmpl'          => $totalQty > 0
                    ? $this->money($totalOdometer / $totalQty)
                    : 0,
            ],

            'groups' => $groups,
        ];
    }

    private function applyIdFilter($query, array $filters, string $requestKey, string $column): void
    {
        if (!array_key_exists($requestKey, $filters)) {
            return;
        }

        $value = $filters[$requestKey];

        if ($value === null || $value === '' || $value === 'all') {
            return;
        }

        if (is_string($value) && str_contains($value, ',')) {
            $value = explode(',', $value);
        }

        if (is_array($value)) {
            $ids = collect($value)
                ->filter(fn ($id) => $id !== null && $id !== '' && $id !== 'all')
                ->map(fn ($id) => (int) $id)
                ->unique()
                ->values()
                ->all();

            if (!empty($ids)) {
                $query->whereIn($column, $ids);
            }

            return;
        }

        $query->where($column, (int) $value);
    }

    private function applySearch($query, array $filters): void
    {
        $search = trim((string) ($filters['search'] ?? $filters['q'] ?? ''));

        if ($search === '') {
            return;
        }

        $like = '%' . str_replace(['%', '_'], ['\%', '\_'], $search) . '%';

        $query->where(function ($q) use ($like, $search) {
            $q->orWhere('companyName', 'ILIKE', $like)
                ->orWhere('stationName', 'ILIKE', $like)
                ->orWhere('fuelName', 'ILIKE', $like)
                ->orWhere('productName', 'ILIKE', $like)
                ->orWhere('tripTitle', 'ILIKE', $like)
                ->orWhere('tVehicleNo', 'ILIKE', $like)
                ->orWhere('driverName', 'ILIKE', $like)
                ->orWhere('issueVoucher', 'ILIKE', $like)
                ->orWhere('issueType', 'ILIKE', $like)
                ->orWhere('remarks', 'ILIKE', $like)
                ->orWhere('ledgerName', 'ILIKE', $like);

            if (is_numeric($search)) {
                $q->orWhere('fuelId', (int) $search)
                    ->orWhere('productId', (int) $search)
                    ->orWhere('vehicleId', (int) $search)
                    ->orWhere('stationId', (int) $search)
                    ->orWhere('driverId', (int) $search)
                    ->orWhere('tripId', (int) $search);
            }
        });
    }

    private function resolveGroupBy(array $filters): string
    {
        $requested = strtolower((string) ($filters['group_by'] ?? 'auto'));

        $allowed = [
            'auto',
            'date',
            'vehicle',
            'product',
            'station',
            'driver',
            'trip',
            'fuel',
            'issue_type',
        ];

        if (!in_array($requested, $allowed, true)) {
            $requested = 'auto';
        }

        if ($requested !== 'auto') {
            return $requested;
        }

        if (!empty($filters['vehicle_id']) && $filters['vehicle_id'] !== 'all') {
            return 'vehicle';
        }

        if (!empty($filters['product_id']) && $filters['product_id'] !== 'all') {
            return 'product';
        }

        if (!empty($filters['station_id']) && $filters['station_id'] !== 'all') {
            return 'station';
        }

        if (!empty($filters['driver_id']) && $filters['driver_id'] !== 'all') {
            return 'driver';
        }

        if (!empty($filters['trip_id']) && $filters['trip_id'] !== 'all') {
            return 'trip';
        }

        return 'vehicle';
    }

    private function formatRow(object $row): array
    {
        $quantity  = $this->num($row->quantity ?? 0);
        $unitPrice = $this->num($row->unitPrice ?? 0);
        $totalCost = $this->num($row->totalCost ?? ($quantity * $unitPrice));

        return [
            'id' => $row->fuelId ?? null,

            'company' => [
                'id'   => $row->companyId ?? null,
                'name' => $row->companyName ?? null,
            ],

            'station' => [
                'id'   => $row->stationId ?? null,
                'name' => $row->stationName ?? null,
            ],

            'fuel' => [
                'id'   => $row->fuelIdRef ?? null,
                'name' => $row->fuelName ?? null,
            ],

            'product' => [
                'id'   => $row->productId ?? null,
                'name' => $row->productName ?? null,
            ],

            'trip' => [
                'id'    => $row->tripId ?? null,
                'title' => $row->tripTitle ?? null,
            ],

            'vehicle' => [
                'id' => $row->vehicleId ?? null,
                'no' => $row->tVehicleNo ?? null,
            ],

            'driver' => [
                'id'   => $row->driverId ?? null,
                'name' => $row->driverName ?? null,
            ],

            'issueDate'    => $this->date($row->issueDate ?? null),
            'issueVoucher' => $row->issueVoucher ?? null,
            'issueType'    => $row->issueType ?? null,

            'quantity'   => $this->money($quantity),
            'unitPrice'  => $this->money($unitPrice),
            'totalCost'  => $this->money($totalCost),
            'odometer'   => $this->money($row->odometer ?? 0),

            'ledger' => [
                'id'   => $row->ledgerId ?? null,
                'name' => $row->ledgerName ?? null,
            ],

            'remarks'        => $row->remarks ?? null,
            'status'         => $row->status ?? null,
            'createdByName'  => $row->createdByName ?? null,
            'approvedByName' => $row->approvedByName ?? null,
            'createdAt'      => $row->createdAt ?? null,
            'updatedAt'      => $row->updatedAt ?? null,
        ];
    }

    private function groupKey(array $row, string $groupBy): string
    {
        return match ($groupBy) {
            'date'       => $row['issueDate'] ?: 'N/A',
            'vehicle'    => (string) ($row['vehicle']['id'] ?? 'N/A'),
            'product'    => (string) ($row['product']['id'] ?? 'N/A'),
            'station'    => (string) ($row['station']['id'] ?? 'N/A'),
            'driver'     => (string) ($row['driver']['id'] ?? 'N/A'),
            'trip'       => (string) ($row['trip']['id'] ?? 'N/A'),
            'fuel'       => (string) ($row['fuel']['id'] ?? 'N/A'),
            'issue_type' => (string) ($row['issueType'] ?? 'N/A'),
            default      => (string) ($row['vehicle']['id'] ?? 'N/A'),
        };
    }

    private function groupLabel(array $row, string $groupBy): string
    {
        return match ($groupBy) {
            'date'       => $row['issueDate'] ?: 'N/A',
            'vehicle'    => $row['vehicle']['no'] ?? 'N/A',
            'product'    => $row['product']['name'] ?? 'N/A',
            'station'    => $row['station']['name'] ?? 'N/A',
            'driver'     => $row['driver']['name'] ?? 'N/A',
            'trip'       => $row['trip']['title'] ?? 'N/A',
            'fuel'       => $row['fuel']['name'] ?? 'N/A',
            'issue_type' => $row['issueType'] ?? 'N/A',
            default      => $row['vehicle']['no'] ?? 'N/A',
        };
    }


    //
    private function getTripInfoRows(array $tripIds): Collection
{
    if (empty($tripIds) || !Schema::hasTable('t_trips')) {
        return collect();
    }

    return DB::table('t_trips as t')
        ->whereIn('t.id', $tripIds)
        ->selectRaw('t.id as "tripId"')
        ->selectRaw('t."vehicleId" as "vehicleId"')
        ->selectRaw('t."odometerStart" as "odometerStart"')
        ->selectRaw('t."odometerEnd" as "odometerEnd"')
        ->selectRaw('t.status as "status"')
        ->get()
        ->map(function ($row) {
            $start = $this->num($row->odometerStart ?? 0);
            $end   = $this->num($row->odometerEnd ?? 0);

            return [
                'tripId'        => (int) $row->tripId,
                'vehicleId'     => $row->vehicleId ? (int) $row->vehicleId : null,
                'odometerStart' => $start,
                'odometerEnd'   => $end,
                'tripOdometer'  => $this->tripOdometer($start, $end),
                'status'        => $row->status ?? null,
            ];
        });
}

private function tripOdometer($start, $end): float
{
    $start = $this->num($start);
    $end   = $this->num($end);

    if ($end <= 0 || $start <= 0 || $end < $start) {
        return 0;
    }

    return round($end - $start, 2);
}

private function totalOdometer(Collection $items, Collection $tripInfoById): float
{
    return round(
        $items
            ->pluck('trip.id')
            ->filter()
            ->unique()
            ->map(function ($tripId) use ($tripInfoById) {
                $trip = $tripInfoById->get((int) $tripId);

                return $trip['tripOdometer'] ?? 0;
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
            'id'          => (int) $set->id,
            'vehicleId'   => (int) $set->vehicleId,
            'vehicleNo'   => $set->vehicleNo,
            'companyId'   => $set->companyId,
            'record_date' => $set->recordDate,
            'employeeId'  => $set->employeeId,
            'remarks'     => $set->remarks,
            'status'      => $set->status,

            'fuelInfo' => $details->map(function ($detail) {
                return [
                    'id'            => (int) $detail->id,
                    'fuel_type'     => $detail->fuelType,
                    'standard_kmpl' => $this->num($detail->standardKmpl),
                    'is_active'     => (bool) $detail->isActive,
                ];
            })->values(),
        ];
    })->values();
}

private function groupStandardKmpl(Collection $items, Collection $kmplByVehicle): array
{
    $first = $items->first();

    $vehicleId = $first['vehicle']['id'] ?? null;

    if (!$vehicleId || !$kmplByVehicle->has((int) $vehicleId)) {
        return [
            'value' => 0,
            'text' => '-',
            'fuelType' => null,
            'kmplInfo' => [],
        ];
    }

    $kmplRow = $kmplByVehicle->get((int) $vehicleId);
    $fuelInfo = collect($kmplRow['fuelInfo'] ?? []);

    $productName = strtolower((string) ($first['product']['name'] ?? ''));

    $matched = $fuelInfo->first(function ($item) use ($productName) {
        $fuelType = strtolower((string) ($item['fuel_type'] ?? ''));

        return $fuelType !== '' &&
            (
                str_contains($productName, $fuelType) ||
                str_contains($fuelType, $productName)
            );
    });

    if (!$matched) {
        $matched = $fuelInfo->firstWhere('is_active', true) ?? $fuelInfo->first();
    }

    if (!$matched) {
        return [
            'value' => 0,
            'text' => '-',
            'fuelType' => null,
            'kmplInfo' => [$kmplRow],
        ];
    }

    $value = $this->money($matched['standard_kmpl'] ?? 0);
    $fuelType = $matched['fuel_type'] ?? null;

    return [
        'value' => $value,
        'text' => trim(($fuelType ? $fuelType . ' ' : '') . $value),
        'fuelType' => $fuelType,
        'kmplInfo' => [$kmplRow],
    ];
}

private function getVehicleTripStatusCounts(array $filters, array $vehicleIds): Collection
{
    if (empty($vehicleIds) || !Schema::hasTable('t_trips')) {
        return collect();
    }

    $query = DB::table('t_trips as t')
        ->whereNull('t.deleted_at')
        ->whereIn(DB::raw('t."vehicleId"'), $vehicleIds)
        ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('draft', 'intransit', 'in_transit', 'in-transit', 'delivered', 'settled')");

    $this->whereIdsRaw($query, 't.id', $filters['trip_id'] ?? null);
    $this->whereIdsRaw($query, 't."vehicleId"', $filters['vehicle_id'] ?? null);
    $this->whereIdsRaw($query, 't."driverId"', $filters['driver_id'] ?? null);

    $startDate = $filters['startDate'] ?? null;
    $endDate   = $filters['endDate'] ?? null;

    if ($startDate && $endDate) {
        $query->whereRaw('t."startDateTime"::date BETWEEN ? AND ?', [$startDate, $endDate]);
    } elseif ($startDate) {
        $query->whereRaw('t."startDateTime"::date >= ?', [$startDate]);
    } elseif ($endDate) {
        $query->whereRaw('t."startDateTime"::date <= ?', [$endDate]);
    }

    $search = trim((string) ($filters['search'] ?? $filters['q'] ?? ''));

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
                $count  = (int) $item->total;

                if ($status === 'draft') {
                    $counts['draft'] += $count;
                }

                if (in_array($status, ['intransit', 'in_transit', 'in-transit'], true)) {
                    $counts['inTransit'] += $count;
                }

                if (in_array($status, ['delivered', 'settled'], true)) {
                    $counts['delivered'] += $count;
                }

                if ($status === 'settled') {
                    $counts['settled'] += $count;
                }
            }

            $counts['vehicleId'] = (int) $vehicleId;
            $counts['statusText'] = 'InTra: ' . $counts['inTransit'] . ' | Dle: ' . $counts['delivered'];

            return $counts;
        })
        ->values();
}

private function groupTripStatus(Collection $items, Collection $tripStatusByVehicle): array
{
    $counts = $this->emptyVehicleTripStatusCounts();

    $vehicleIds = $items
        ->pluck('vehicle.id')
        ->filter()
        ->unique()
        ->values();

    foreach ($vehicleIds as $vehicleId) {
        $row = $tripStatusByVehicle->get((int) $vehicleId);

        if (!$row) {
            continue;
        }

        $counts['draft']     += (int) ($row['draft'] ?? 0);
        $counts['inTransit'] += (int) ($row['inTransit'] ?? 0);
        $counts['delivered'] += (int) ($row['delivered'] ?? 0);
        $counts['settled']   += (int) ($row['settled'] ?? 0);
    }

    $counts['statusText'] = 'InTra: ' . $counts['inTransit'] . ' | Dle: ' . $counts['delivered'];

    return $counts;
}

private function emptyVehicleTripStatusCounts(): array
{
    return [
        'draft' => 0,
        'inTransit' => 0,
        'delivered' => 0,
        'settled' => 0,
        'statusText' => 'InTra: 0 | Dle: 0',
    ];
}

private function whereIdsRaw($query, string $column, mixed $value): void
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
    private function num($value): float
    {
        return (float) ($value ?? 0);
    }

    private function money($value): float
    {
        return round((float) ($value ?? 0), 2);
    }

    private function date($value): ?string
    {
        if (!$value) {
            return null;
        }

        return Carbon::parse($value)->format('Y-m-d');
    }
}
