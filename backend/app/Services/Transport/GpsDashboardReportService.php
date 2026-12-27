<?php

namespace App\Services\Transport;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class GpsDashboardReportService
{
    public function report(array $filters): array
    {
        [$start, $end] = $this->dateRange($filters);

        $vehicles = $this->vehicles($filters);

        $latestGps = $this->latestGpsByVehicle($filters, $start, $end, $vehicles);
        $gpsKm     = $this->gpsKmByVehicle($filters, $start, $end, $vehicles);
        $alerts    = $this->alertDashboard($filters, $start, $end, $vehicles);

        $data = $this->vehicleGpsData($vehicles, $latestGps, $gpsKm, $filters, $end);

        $summary = $this->summary($data, $alerts);

        return [
            'filters' => [
                'startDate' => Carbon::parse($start)->toDateString(),
                'endDate' => Carbon::parse($end)->toDateString(),

                'companyId' => $filters['companyId'] ?? null,
                'sectorId' => $filters['sectorId'] ?? null,
                'vehicleId' => $filters['vehicleId'] ?? null,
                'gpsDeviceId' => $filters['gpsDeviceId'] ?? null,
                'status' => $filters['status'] ?? null,

                'speedLimit' => (float) ($filters['speedLimit'] ?? 60),
                'movingSpeed' => (float) ($filters['movingSpeed'] ?? 5),
                'offlineMinutes' => (int) ($filters['offlineMinutes'] ?? 30),
            ],

            'cards' => $this->cards($summary),

            'summary' => $summary,

            'gps' => [
                'cards' => $this->gpsCards($summary),
                'statusWise' => $this->gpsStatusWise($data),
                'deviceStatusWise' => $this->deviceStatusWise($data),
            ],

            'alerts' => $alerts,

            'charts' => [
                'vehicleGpsStatusWise' => $this->gpsStatusWise($data),
                'topSpeedVehicles' => $this->topSpeedVehicles($data),
                'topDistanceVehicles' => $this->topDistanceVehicles($data),
                'lowSignalVehicles' => $this->lowSignalVehicles($data),
                'alertTypeWise' => $alerts['typeWise'] ?? [],
            ],

            'data' => [
                'vehicles' => $data,
                'recentAlerts' => $alerts['recentAlerts'] ?? [],
            ],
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

                MAX(vv."gpsDeviceId") AS gps_device_id,

                MAX(vv."ownership"::text) AS ownership,
                MAX(vv."fuelType"::text) AS fuel_type,
                MAX(vv."capacity"::text) AS capacity,
                MAX(vv."capacityUnit"::text) AS capacity_unit,
                MAX(vv."currentOdometer") AS current_odometer,

                MAX(vv."status"::text) AS vehicle_status
            ')
            ->groupByRaw('vv."id"');

        if (!empty($filters['companyId'])) {
            $q->whereRaw('vv."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['vehicleId'])) {
            $q->whereRaw('vv."id" = ?', [$filters['vehicleId']]);
        }

        if (!empty($filters['gpsDeviceId'])) {
            $q->whereRaw('vv."gpsDeviceId" = ?', [$filters['gpsDeviceId']]);
        }

        if (!empty($filters['status'])) {
            $q->whereRaw('LOWER(vv."status"::text) = ?', [strtolower($filters['status'])]);
        }

        return $q
            ->orderByRaw('MAX(vv."id") DESC')
            ->limit($limit)
            ->get();
    }

    private function vehicleGpsData(
        Collection $vehicles,
        Collection $latestGps,
        Collection $gpsKm,
        array $filters,
        string $end
    ): Collection {
        $speedLimit = (float) ($filters['speedLimit'] ?? 60);
        $movingSpeed = (float) ($filters['movingSpeed'] ?? 5);
        $offlineMinutes = (int) ($filters['offlineMinutes'] ?? 30);

        $endTime = Carbon::parse($end);

        return $vehicles->map(function ($vehicle) use (
            $latestGps,
            $gpsKm,
            $speedLimit,
            $movingSpeed,
            $offlineMinutes,
            $endTime
        ) {
            $vehicleId = (int) $vehicle->vehicle_id;

            $gps = $latestGps[$vehicleId] ?? null;
            $km = (float) (($gpsKm[$vehicleId]->gps_km ?? 0));

            $gpsDeviceId = $vehicle->gps_device_id ?? ($gps->gps_device_id ?? null);

            $hasGps = !empty($gpsDeviceId);

            $lastSeen = !empty($gps->last_seen)
                ? Carbon::parse($gps->last_seen)
                : null;

            $minutesSinceLast = $lastSeen
                ? $lastSeen->diffInMinutes($endTime, false)
                : null;

            $isOffline = !$gps || !$lastSeen || $minutesSinceLast > $offlineMinutes;

            $speed = (float) ($gps->speed ?? 0);
            $ignitionOn = $this->isIgnitionOn($gps->ignition ?? null);

            $gpsStatus = 'no_gps';

            if ($hasGps && $isOffline) {
                $gpsStatus = 'offline';
            } elseif ($hasGps && $speed > $movingSpeed) {
                $gpsStatus = 'moving';
            } elseif ($hasGps && $speed <= $movingSpeed && $ignitionOn) {
                $gpsStatus = 'idle';
            } elseif ($hasGps) {
                $gpsStatus = 'stopped';
            }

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
                'currentOdometer' => $vehicle->current_odometer,
                'vehicleStatus' => $vehicle->vehicle_status,

                'gps' => [
                    'gpsDeviceId' => $gpsDeviceId ? (int) $gpsDeviceId : null,
                    'hasGps' => $hasGps,
                    'status' => $gpsStatus,

                    'lastSeen' => $lastSeen ? $lastSeen->toDateTimeString() : null,
                    'minutesSinceLastSignal' => $minutesSinceLast,

                    'latitude' => $gps->latitude ?? null,
                    'longitude' => $gps->longitude ?? null,

                    'speed' => round($speed, 2),
                    'speedLimit' => $speedLimit,
                    'isOverSpeed' => $speed > $speedLimit,

                    'ignition' => $gps->ignition ?? null,
                    'ignitionOn' => $ignitionOn,

                    'signalStrength' => $gps->signal_strength ?? null,
                    'battery' => $gps->battery ?? null,
                    'rawStatus' => $gps->raw_status ?? null,
                ],

                'distance' => [
                    'gpsKm' => round($km, 2),
                ],
            ];
        })->values();
    }

    private function summary(Collection $data, array $alerts): array
    {
        $totalVehicles = $data->count();

        $gpsInstalled = $data->filter(fn ($row) => $row['gps']['hasGps'])->count();
        $noGps = $data->filter(fn ($row) => !$row['gps']['hasGps'])->count();

        $online = $data->filter(fn ($row) => in_array($row['gps']['status'], ['moving', 'idle', 'stopped'], true))->count();
        $offline = $data->filter(fn ($row) => $row['gps']['status'] === 'offline')->count();

        $moving = $data->filter(fn ($row) => $row['gps']['status'] === 'moving')->count();
        $idle = $data->filter(fn ($row) => $row['gps']['status'] === 'idle')->count();
        $stopped = $data->filter(fn ($row) => $row['gps']['status'] === 'stopped')->count();

        $overSpeed = $data->filter(fn ($row) => $row['gps']['isOverSpeed'])->count();

        $totalGpsKm = $data->sum(fn ($row) => (float) $row['distance']['gpsKm']);
        $maxSpeed = $data->max(fn ($row) => (float) $row['gps']['speed']);
        $avgSpeed = $data->count() > 0
            ? $data->avg(fn ($row) => (float) $row['gps']['speed'])
            : 0;

        return [
            'totalVehicles' => $totalVehicles,

            'gpsInstalledVehicles' => $gpsInstalled,
            'noGpsVehicles' => $noGps,

            'gpsCoveragePercent' => $totalVehicles > 0
                ? round(($gpsInstalled / $totalVehicles) * 100, 2)
                : 0,

            'onlineVehicles' => $online,
            'offlineVehicles' => $offline,

            'movingVehicles' => $moving,
            'idleVehicles' => $idle,
            'stoppedVehicles' => $stopped,

            'overSpeedVehicles' => $overSpeed,

            'totalGpsKm' => round((float) $totalGpsKm, 2),
            'averageSpeed' => round((float) $avgSpeed, 2),
            'maxSpeed' => round((float) $maxSpeed, 2),

            'totalAlerts' => (int) ($alerts['summary']['totalAlerts'] ?? 0),
            'overSpeedAlerts' => (int) ($alerts['summary']['overSpeedAlerts'] ?? 0),
            'geofenceAlerts' => (int) ($alerts['summary']['geofenceAlerts'] ?? 0),
            'powerCutAlerts' => (int) ($alerts['summary']['powerCutAlerts'] ?? 0),
            'sosAlerts' => (int) ($alerts['summary']['sosAlerts'] ?? 0),
        ];
    }

    private function cards(array $summary): array
    {
        return [
            [
                'key' => 'totalVehicles',
                'label' => 'Total Vehicles',
                'value' => $summary['totalVehicles'],
            ],
            [
                'key' => 'gpsInstalledVehicles',
                'label' => 'GPS Installed',
                'value' => $summary['gpsInstalledVehicles'],
            ],
            [
                'key' => 'noGpsVehicles',
                'label' => 'No GPS',
                'value' => $summary['noGpsVehicles'],
            ],
            [
                'key' => 'onlineVehicles',
                'label' => 'Online Vehicles',
                'value' => $summary['onlineVehicles'],
            ],
            [
                'key' => 'offlineVehicles',
                'label' => 'Offline Vehicles',
                'value' => $summary['offlineVehicles'],
            ],
            [
                'key' => 'movingVehicles',
                'label' => 'Moving Vehicles',
                'value' => $summary['movingVehicles'],
            ],
            [
                'key' => 'idleVehicles',
                'label' => 'Idle Vehicles',
                'value' => $summary['idleVehicles'],
            ],
            [
                'key' => 'stoppedVehicles',
                'label' => 'Stopped Vehicles',
                'value' => $summary['stoppedVehicles'],
            ],
            [
                'key' => 'overSpeedVehicles',
                'label' => 'Over Speed',
                'value' => $summary['overSpeedVehicles'],
            ],
            [
                'key' => 'totalGpsKm',
                'label' => 'GPS KM',
                'value' => $summary['totalGpsKm'],
            ],
            [
                'key' => 'totalAlerts',
                'label' => 'GPS Alerts',
                'value' => $summary['totalAlerts'],
            ],
        ];
    }

    private function gpsCards(array $summary): array
    {
        return [
            [
                'key' => 'gpsCoveragePercent',
                'label' => 'GPS Coverage %',
                'value' => $summary['gpsCoveragePercent'],
            ],
            [
                'key' => 'averageSpeed',
                'label' => 'Average Speed',
                'value' => $summary['averageSpeed'],
            ],
            [
                'key' => 'maxSpeed',
                'label' => 'Max Speed',
                'value' => $summary['maxSpeed'],
            ],
            [
                'key' => 'totalGpsKm',
                'label' => 'Total GPS KM',
                'value' => $summary['totalGpsKm'],
            ],
        ];
    }

    private function gpsStatusWise(Collection $data): array
    {
        $keys = [
            'moving' => 'Moving',
            'idle' => 'Idle',
            'stopped' => 'Stopped',
            'offline' => 'Offline',
            'no_gps' => 'No GPS',
        ];

        return collect($keys)
            ->map(function ($label, $key) use ($data) {
                return [
                    'key' => $key,
                    'label' => $label,
                    'value' => $data->filter(fn ($row) => $row['gps']['status'] === $key)->count(),
                ];
            })
            ->values()
            ->toArray();
    }

    private function deviceStatusWise(Collection $data): array
    {
        return [
            [
                'key' => 'installed',
                'label' => 'Installed',
                'value' => $data->filter(fn ($row) => $row['gps']['hasGps'])->count(),
            ],
            [
                'key' => 'notInstalled',
                'label' => 'Not Installed',
                'value' => $data->filter(fn ($row) => !$row['gps']['hasGps'])->count(),
            ],
            [
                'key' => 'online',
                'label' => 'Online',
                'value' => $data->filter(fn ($row) => in_array($row['gps']['status'], ['moving', 'idle', 'stopped'], true))->count(),
            ],
            [
                'key' => 'offline',
                'label' => 'Offline',
                'value' => $data->filter(fn ($row) => $row['gps']['status'] === 'offline')->count(),
            ],
        ];
    }

    private function topSpeedVehicles(Collection $data): array
    {
        return $data
            ->filter(fn ($row) => (float) $row['gps']['speed'] > 0)
            ->sortByDesc(fn ($row) => (float) $row['gps']['speed'])
            ->take(10)
            ->map(fn ($row) => [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'numberPlate' => $row['numberPlate'],
                'value' => $row['gps']['speed'],
                'speed' => $row['gps']['speed'],
                'gpsStatus' => $row['gps']['status'],
                'lastSeen' => $row['gps']['lastSeen'],
            ])
            ->values()
            ->toArray();
    }

    private function topDistanceVehicles(Collection $data): array
    {
        return $data
            ->filter(fn ($row) => (float) $row['distance']['gpsKm'] > 0)
            ->sortByDesc(fn ($row) => (float) $row['distance']['gpsKm'])
            ->take(10)
            ->map(fn ($row) => [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'numberPlate' => $row['numberPlate'],
                'value' => $row['distance']['gpsKm'],
                'gpsKm' => $row['distance']['gpsKm'],
                'gpsStatus' => $row['gps']['status'],
            ])
            ->values()
            ->toArray();
    }

    private function lowSignalVehicles(Collection $data): array
    {
        return $data
            ->filter(fn ($row) => $row['gps']['signalStrength'] !== null)
            ->sortBy(fn ($row) => (float) $row['gps']['signalStrength'])
            ->take(10)
            ->map(fn ($row) => [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],
                'numberPlate' => $row['numberPlate'],
                'value' => $row['gps']['signalStrength'],
                'signalStrength' => $row['gps']['signalStrength'],
                'lastSeen' => $row['gps']['lastSeen'],
            ])
            ->values()
            ->toArray();
    }

    private function latestGpsByVehicle(
        array $filters,
        string $start,
        string $end,
        Collection $vehicles
    ): Collection {
        $table = $this->gpsLogTable();

        if (!$table) {
            return collect();
        }

        $cols = $this->gpsLogColumns($table);

        if (empty($cols['vehicle']) || empty($cols['time'])) {
            return collect();
        }

        $vehicleIds = $vehicles->pluck('vehicle_id')->filter()->unique()->values()->all();

        if (empty($vehicleIds)) {
            return collect();
        }

        $latest = DB::table($table . ' as gl')
            ->selectRaw(
                $this->ref('gl', $cols['vehicle']) . '::bigint AS vehicle_id, ' .
                'MAX(' . $this->ref('gl', $cols['time']) . ') AS latest_time'
            )
            ->whereBetween(DB::raw($this->ref('gl', $cols['time'])), [$start, $end])
            ->whereIn(DB::raw($this->ref('gl', $cols['vehicle'])), $vehicleIds)
            ->groupByRaw($this->ref('gl', $cols['vehicle']));

        $q = DB::table($table . ' as gl')
            ->joinSub($latest, 'latest_gps', function ($join) use ($cols) {
                $join->whereRaw('latest_gps.vehicle_id = ' . $this->ref('gl', $cols['vehicle']));
                $join->whereRaw('latest_gps.latest_time = ' . $this->ref('gl', $cols['time']));
            })
            ->selectRaw(implode(', ', [
                $this->ref('gl', $cols['vehicle']) . '::bigint AS vehicle_id',
                $this->selectOrNull('gl', $cols['device'] ?? null, 'gps_device_id'),
                $this->selectOrNull('gl', $cols['lat'] ?? null, 'latitude'),
                $this->selectOrNull('gl', $cols['lng'] ?? null, 'longitude'),
                $this->selectOrZero('gl', $cols['speed'] ?? null, 'speed'),
                $this->selectOrNull('gl', $cols['ignition'] ?? null, 'ignition'),
                $this->selectOrNull('gl', $cols['signal'] ?? null, 'signal_strength'),
                $this->selectOrNull('gl', $cols['battery'] ?? null, 'battery'),
                $this->selectOrNull('gl', $cols['status'] ?? null, 'raw_status'),
                $this->ref('gl', $cols['time']) . ' AS last_seen',
            ]));

        return $q->get()->keyBy(fn ($row) => (int) $row->vehicle_id);
    }

    private function gpsKmByVehicle(
        array $filters,
        string $start,
        string $end,
        Collection $vehicles
    ): Collection {
        $table = $this->gpsLogTable();

        if (!$table) {
            return collect();
        }

        $cols = $this->gpsLogColumns($table);

        if (empty($cols['vehicle']) || empty($cols['time'])) {
            return collect();
        }

        $vehicleIds = $vehicles->pluck('vehicle_id')->filter()->unique()->values()->all();

        if (empty($vehicleIds)) {
            return collect();
        }

        $odometerCol = $cols['odometer'] ?? null;
        $distanceCol = $cols['distance'] ?? null;

        if (!$odometerCol && !$distanceCol) {
            return collect();
        }

        if ($odometerCol) {
            $kmExpr = '
                CASE
                    WHEN MAX(' . $this->ref('gl', $odometerCol) . ') >= MIN(' . $this->ref('gl', $odometerCol) . ')
                    THEN MAX(' . $this->ref('gl', $odometerCol) . ') - MIN(' . $this->ref('gl', $odometerCol) . ')
                    ELSE 0
                END
            ';
        } else {
            $kmExpr = 'COALESCE(SUM(' . $this->ref('gl', $distanceCol) . '), 0)';
        }

        return DB::table($table . ' as gl')
            ->selectRaw(
                $this->ref('gl', $cols['vehicle']) . '::bigint AS vehicle_id,
                COALESCE(' . $kmExpr . ', 0) AS gps_km'
            )
            ->whereBetween(DB::raw($this->ref('gl', $cols['time'])), [$start, $end])
            ->whereIn(DB::raw($this->ref('gl', $cols['vehicle'])), $vehicleIds)
            ->groupByRaw($this->ref('gl', $cols['vehicle']))
            ->get()
            ->keyBy(fn ($row) => (int) $row->vehicle_id);
    }

    private function alertDashboard(
        array $filters,
        string $start,
        string $end,
        Collection $vehicles
    ): array {
        $table = $this->gpsAlertTable();

        if (!$table) {
            return [
                'cards' => $this->alertCards([]),
                'summary' => [
                    'totalAlerts' => 0,
                    'overSpeedAlerts' => 0,
                    'geofenceAlerts' => 0,
                    'powerCutAlerts' => 0,
                    'sosAlerts' => 0,
                ],
                'typeWise' => [],
                'vehicleWise' => [],
                'recentAlerts' => [],
            ];
        }

        $cols = $this->gpsAlertColumns($table);

        if (empty($cols['time'])) {
            return [
                'cards' => $this->alertCards([]),
                'summary' => [
                    'totalAlerts' => 0,
                    'overSpeedAlerts' => 0,
                    'geofenceAlerts' => 0,
                    'powerCutAlerts' => 0,
                    'sosAlerts' => 0,
                ],
                'typeWise' => [],
                'vehicleWise' => [],
                'recentAlerts' => [],
            ];
        }

        $vehicleIds = $vehicles->pluck('vehicle_id')->filter()->unique()->values()->all();

        $base = DB::table($table . ' as ga')
            ->whereBetween(DB::raw($this->ref('ga', $cols['time'])), [$start, $end]);

        if (!empty($cols['vehicle']) && !empty($vehicleIds)) {
            $base->whereIn(DB::raw($this->ref('ga', $cols['vehicle'])), $vehicleIds);
        }

        if (!empty($filters['alertType']) && !empty($cols['type'])) {
            $base->whereRaw('LOWER(' . $this->ref('ga', $cols['type']) . '::text) = ?', [
                strtolower($filters['alertType']),
            ]);
        }

        $typeExpr = !empty($cols['type'])
            ? 'LOWER(COALESCE(' . $this->ref('ga', $cols['type']) . '::text, \'\'))'
            : "''";

        $summary = (clone $base)
            ->selectRaw("
                COUNT(*) AS total_alerts,

                SUM(CASE
                    WHEN {$typeExpr} LIKE '%speed%'
                    THEN 1 ELSE 0
                END) AS over_speed_alerts,

                SUM(CASE
                    WHEN {$typeExpr} LIKE '%geo%'
                    THEN 1 ELSE 0
                END) AS geofence_alerts,

                SUM(CASE
                    WHEN {$typeExpr} LIKE '%power%'
                    OR {$typeExpr} LIKE '%battery%'
                    THEN 1 ELSE 0
                END) AS power_cut_alerts,

                SUM(CASE
                    WHEN {$typeExpr} LIKE '%sos%'
                    OR {$typeExpr} LIKE '%panic%'
                    THEN 1 ELSE 0
                END) AS sos_alerts
            ")
            ->first();

        $typeWise = [];

        if (!empty($cols['type'])) {
            $typeWise = (clone $base)
                ->selectRaw(
                    $this->ref('ga', $cols['type']) . '::text AS alert_type,
                    COUNT(*) AS count'
                )
                ->groupByRaw($this->ref('ga', $cols['type']))
                ->orderByDesc('count')
                ->limit(20)
                ->get()
                ->map(fn ($row) => [
                    'alertType' => $row->alert_type ?: 'Unknown',
                    'count' => (int) $row->count,
                ])
                ->values()
                ->toArray();
        }

        $vehicleWise = [];

        if (!empty($cols['vehicle'])) {
            $vehicleWise = (clone $base)
                ->leftJoin('view_t_vehicles as vv', function ($join) use ($cols) {
                    $join->whereRaw('vv."id" = ' . $this->ref('ga', $cols['vehicle']));
                })
                ->selectRaw(
                    $this->ref('ga', $cols['vehicle']) . '::bigint AS vehicle_id,
                    MAX(vv."tVehicleNo"::text) AS vehicle_no,
                    COUNT(*) AS count'
                )
                ->groupByRaw($this->ref('ga', $cols['vehicle']))
                ->orderByDesc('count')
                ->limit(10)
                ->get()
                ->map(fn ($row) => [
                    'vehicleId' => (int) $row->vehicle_id,
                    'vehicleNo' => $row->vehicle_no,
                    'value' => (int) $row->count,
                    'count' => (int) $row->count,
                ])
                ->values()
                ->toArray();
        }

        $recentAlerts = (clone $base)
            ->leftJoin('view_t_vehicles as vv', function ($join) use ($cols) {
                if (!empty($cols['vehicle'])) {
                    $join->whereRaw('vv."id" = ' . $this->ref('ga', $cols['vehicle']));
                } else {
                    $join->whereRaw('1 = 0');
                }
            })
            ->selectRaw(implode(', ', [
                $this->selectOrNull('ga', $cols['id'] ?? null, 'id'),
                $this->selectOrNull('ga', $cols['vehicle'] ?? null, 'vehicle_id'),
                'MAX(vv."tVehicleNo"::text) AS vehicle_no',
                $this->selectOrNull('ga', $cols['type'] ?? null, 'alert_type'),
                $this->selectOrNull('ga', $cols['message'] ?? null, 'message'),
                $this->selectOrNull('ga', $cols['speed'] ?? null, 'speed'),
                $this->ref('ga', $cols['time']) . ' AS alert_time',
            ]))
            ->groupByRaw($this->recentAlertGroupBy($cols))
            ->orderByRaw($this->ref('ga', $cols['time']) . ' DESC')
            ->limit((int) ($filters['limit'] ?? 50))
            ->get()
            ->map(fn ($row) => [
                'id' => $row->id ?? null,
                'vehicleId' => $row->vehicle_id ? (int) $row->vehicle_id : null,
                'vehicleNo' => $row->vehicle_no,
                'alertType' => $row->alert_type ?? null,
                'message' => $row->message ?? null,
                'speed' => $row->speed ?? null,
                'alertTime' => $row->alert_time ?? null,
            ])
            ->values()
            ->toArray();

        $summaryArr = [
            'totalAlerts' => (int) ($summary->total_alerts ?? 0),
            'overSpeedAlerts' => (int) ($summary->over_speed_alerts ?? 0),
            'geofenceAlerts' => (int) ($summary->geofence_alerts ?? 0),
            'powerCutAlerts' => (int) ($summary->power_cut_alerts ?? 0),
            'sosAlerts' => (int) ($summary->sos_alerts ?? 0),
        ];

        return [
            'cards' => $this->alertCards($summaryArr),
            'summary' => $summaryArr,
            'typeWise' => $typeWise,
            'vehicleWise' => $vehicleWise,
            'recentAlerts' => $recentAlerts,
        ];
    }

    private function alertCards(array $summary): array
    {
        return [
            [
                'key' => 'totalAlerts',
                'label' => 'Total Alerts',
                'value' => (int) ($summary['totalAlerts'] ?? 0),
            ],
            [
                'key' => 'overSpeedAlerts',
                'label' => 'Over Speed Alerts',
                'value' => (int) ($summary['overSpeedAlerts'] ?? 0),
            ],
            [
                'key' => 'geofenceAlerts',
                'label' => 'Geofence Alerts',
                'value' => (int) ($summary['geofenceAlerts'] ?? 0),
            ],
            [
                'key' => 'powerCutAlerts',
                'label' => 'Power/Battery Alerts',
                'value' => (int) ($summary['powerCutAlerts'] ?? 0),
            ],
            [
                'key' => 'sosAlerts',
                'label' => 'SOS Alerts',
                'value' => (int) ($summary['sosAlerts'] ?? 0),
            ],
        ];
    }

    private function gpsLogTable(): ?string
    {
        foreach ([
            'gps_location_logs',
            't_gps_location_logs',
            'gps_logs',
            'vehicle_gps_logs',
            'gps_positions',
        ] as $table) {
            if (Schema::hasTable($table)) {
                return $table;
            }
        }

        return null;
    }

    private function gpsAlertTable(): ?string
    {
        foreach ([
            'gps_alerts',
            't_gps_alerts',
            'vehicle_gps_alerts',
            'gps_notifications',
        ] as $table) {
            if (Schema::hasTable($table)) {
                return $table;
            }
        }

        return null;
    }

    private function gpsLogColumns(string $table): array
    {
        return [
            'vehicle' => $this->firstColumn($table, ['vehicle_id', 'vehicleId', 'vehicle']),
            'device' => $this->firstColumn($table, ['gps_device_id', 'gpsDeviceId', 'device_id', 'deviceId', 'gps_id']),
            'lat' => $this->firstColumn($table, ['latitude', 'lat']),
            'lng' => $this->firstColumn($table, ['longitude', 'lng', 'lon']),
            'speed' => $this->firstColumn($table, ['speed', 'speed_kmh', 'speedKm', 'speed_km']),
            'ignition' => $this->firstColumn($table, ['ignition', 'engine_status', 'engineStatus', 'acc_status']),
            'signal' => $this->firstColumn($table, ['signal_strength', 'signalStrength', 'gsm_signal', 'gps_signal']),
            'battery' => $this->firstColumn($table, ['battery', 'battery_level', 'batteryLevel']),
            'status' => $this->firstColumn($table, ['status', 'gps_status', 'device_status']),
            'time' => $this->firstColumn($table, ['recorded_at', 'gps_time', 'tracked_at', 'location_time', 'created_at']),
            'odometer' => $this->firstColumn($table, ['odometer', 'gps_odometer', 'total_odometer']),
            'distance' => $this->firstColumn($table, ['distance_km', 'distance', 'trip_distance']),
        ];
    }

    private function gpsAlertColumns(string $table): array
    {
        return [
            'id' => $this->firstColumn($table, ['id']),
            'vehicle' => $this->firstColumn($table, ['vehicle_id', 'vehicleId']),
            'device' => $this->firstColumn($table, ['gps_device_id', 'gpsDeviceId', 'device_id']),
            'type' => $this->firstColumn($table, ['alert_type', 'alertType', 'type', 'event_type']),
            'message' => $this->firstColumn($table, ['message', 'remarks', 'description']),
            'speed' => $this->firstColumn($table, ['speed', 'speed_kmh']),
            'time' => $this->firstColumn($table, ['alert_time', 'event_time', 'created_at']),
        ];
    }

    private function firstColumn(string $table, array $candidates): ?string
    {
        foreach ($candidates as $column) {
            if (Schema::hasColumn($table, $column)) {
                return $column;
            }
        }

        return null;
    }

    private function ref(string $alias, string $column): string
    {
        return $alias . '."' . str_replace('"', '""', $column) . '"';
    }

    private function selectOrNull(string $alias, ?string $column, string $as): string
    {
        if (!$column) {
            return 'NULL AS ' . $as;
        }

        return $this->ref($alias, $column) . ' AS ' . $as;
    }

    private function selectOrZero(string $alias, ?string $column, string $as): string
    {
        if (!$column) {
            return '0 AS ' . $as;
        }

        return 'COALESCE(' . $this->ref($alias, $column) . ', 0) AS ' . $as;
    }

    private function recentAlertGroupBy(array $cols): string
    {
        $items = [];

        foreach (['id', 'vehicle', 'type', 'message', 'speed', 'time'] as $key) {
            if (!empty($cols[$key])) {
                $items[] = $this->ref('ga', $cols[$key]);
            }
        }

        return !empty($items) ? implode(', ', $items) : '1';
    }

    private function isIgnitionOn($value): bool
    {
        $value = strtolower(trim((string) $value));

        return in_array($value, ['1', 'true', 'on', 'yes', 'running', 'engine_on'], true);
    }
}
