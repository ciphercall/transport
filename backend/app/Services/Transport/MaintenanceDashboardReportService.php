<?php

namespace App\Services\Transport;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class MaintenanceDashboardReportService
{
    public function report(array $filters): array
    {
        [$start, $end] = $this->dateRange($filters);

        $jobs = $this->jobRows($filters, $start, $end);
        $requests = $this->requestRows($filters, $start, $end);

        // Cost calculation only completed jobs
        $completedJobs = $this->completedJobRows($jobs);

        // Request priorityWise and vehicleWise only valid requests
        $validRequests = $this->validRequestRows($requests);

        $summary = $this->summary($jobs, $requests);

        return [
            'filters' => [
                'startDate' => Carbon::parse($start)->toDateString(),
                'endDate' => Carbon::parse($end)->toDateString(),
                'companyId' => $filters['companyId'] ?? null,
                'sectorId' => $filters['sectorId'] ?? null,
                'vehicleId' => $filters['vehicleId'] ?? null,
                'workshopId' => $filters['workshopId'] ?? null,
                'issueTypeId' => $filters['issueTypeId'] ?? null,
                'mechanicId' => $filters['mechanicId'] ?? null,
                'status' => $filters['status'] ?? null,
                'jobStatus' => $filters['jobStatus'] ?? null,
                'requestStatus' => $filters['requestStatus'] ?? null,
                'priority' => $filters['priority'] ?? null,
            ],

            'cards' => $this->cards($summary),

            'summary' => $summary,

            'requests' => [
                // cards removed
                'statusWise' => $this->requestStatusWise($requests),

                // only valid requests
                'priorityWise' => $this->requestPriorityWise($validRequests),
                'vehicleWise' => $this->requestVehicleWise($validRequests),
            ],

            'maintenance' => [
                // cards removed
                'statusWise' => $this->jobStatusWise($jobs),

                // only completed jobs cost
                'costBreakdown' => $this->costBreakdown($completedJobs),
            ],

            // only completed jobs calculation
            'vehicleWise' => $this->vehicleWiseMaintenance($completedJobs),

            // only completed jobs calculation
            'topMaintenance' => $this->topMaintenance($completedJobs),

            'charts' => [
                'jobStatusWise' => $this->jobStatusWise($jobs),
                'requestStatusWise' => $this->requestStatusWise($requests),

                // only valid requests
                'priorityWise' => $this->requestPriorityWise($validRequests),

                // only completed jobs calculation
                'vehicleWise' => $this->vehicleWiseMaintenance($completedJobs, 10),

                // cost charts also completed-only
                'workshopWise' => $this->workshopWise($completedJobs),
                // 'issueTypeWise' => $this->issueTypeWise($completedJobs),
                'mechanicWise' => $this->mechanicWise($completedJobs),
                // 'monthWise' => $this->monthWise($completedJobs),
            ],

            // recentMaintenance list same thakbe, all jobs show korbe
            'recentMaintenance' => $this->recentMaintenance($jobs, (int) ($filters['limit'] ?? 50)),

            'data' => $this->recentMaintenance($jobs, (int) ($filters['limit'] ?? 50)),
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

    private function jobRows(array $filters, string $start, string $end): Collection
    {
        $q = DB::table('view_t_maintenance_vehicle_report as mv')
            ->selectRaw('
                mv."jobId"::bigint AS job_id,

                MAX(mv."maintenanceRequestId") AS maintenance_request_id,

                COALESCE(MAX(mv."vehicle_id"), MAX(mv."requestVehicleId")) AS vehicle_id,
                COALESCE(MAX(mv."vehicleNo"::text), MAX(mv."requestVehicleNo"::text)) AS vehicle_no,
                COALESCE(MAX(mv."vehicleNumberPlate"::text), MAX(mv."requestVehicleNumberPlate"::text)) AS number_plate,

                MAX(mv."vehicleCompanyId") AS company_id,
                MAX(mv."vehicleTypeId") AS vehicle_type_id,
                MAX(mv."vehicleStatus"::text) AS vehicle_status,

                MAX(mv."sector_id") AS sector_id,
                MAX(mv."sectorName"::text) AS sector_name,

                MAX(mv."workshop_id") AS workshop_id,
                COALESCE(MAX(mv."workshopName"::text), MAX(mv."requestWorkshopName"::text)) AS workshop_name,

                MAX(mv."requestDate") AS request_date,
                MAX(mv."requestStatus"::text) AS request_status,
                MAX(mv."requestPriority"::text) AS request_priority,
                MAX(mv."requestEstimatedCost") AS request_estimated_cost,

                MAX(mv."job_date") AS job_date,
                MAX(mv."job_no"::text) AS job_no,
                MAX(mv."job_title"::text) AS job_title,
                MAX(mv."job_description"::text) AS job_description,

                MAX((mv."issue_type"::jsonb ->> 0)::bigint) AS issue_type_id,

                COALESCE(
                    MAX(mv."issueTypeName"::text),
                    MAX(mv."requestIssueTypeName"::text),
                    MAX(mv."requestIssueTypeRaw"::text)
                ) AS issue_type_name,

                MAX(mv."mechanic_id") AS mechanic_id,
                MAX(mv."mechanicName"::text) AS mechanic_name,

                MAX(mv."performed_by") AS performed_by,
                MAX(mv."performedByName"::text) AS performed_by_name,

                MAX(mv."job_type"::text) AS job_type,
                MAX(mv."status"::text) AS job_status,

                COALESCE(MAX(mv."labor_cost"), 0) AS labor_cost,

                GREATEST(
                    COALESCE(MAX(mv."parts_cost"), 0),
                    COALESCE(SUM(mv."total_price"), 0)
                ) AS parts_cost,

                COALESCE(MAX(mv."other_cost"), 0) AS other_cost,
                COALESCE(MAX(mv."discount"), 0) AS discount,
                COALESCE(MAX(mv."tax"), 0) AS tax,

                COUNT(DISTINCT mv."partRowId") AS parts_count,
                COALESCE(SUM(mv."quantity"), 0) AS parts_quantity,
                COALESCE(SUM(mv."total_price"), 0) AS parts_total_price,

                CASE
                    WHEN COALESCE(MAX(mv."grand_total"), 0) > 0
                        THEN COALESCE(MAX(mv."grand_total"), 0)
                    ELSE
                        (
                            COALESCE(MAX(mv."labor_cost"), 0)
                            + GREATEST(
                                COALESCE(MAX(mv."parts_cost"), 0),
                                COALESCE(SUM(mv."total_price"), 0)
                            )
                            + COALESCE(MAX(mv."other_cost"), 0)
                            - COALESCE(MAX(mv."discount"), 0)
                            + COALESCE(MAX(mv."tax"), 0)
                        )
                END AS grand_total
            ')
            ->whereBetween(DB::raw('mv."job_date"'), [
                Carbon::parse($start)->toDateString(),
                Carbon::parse($end)->toDateString(),
            ])
            ->groupByRaw('mv."jobId"');

        if (!empty($filters['companyId'])) {
            $q->whereRaw('mv."vehicleCompanyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['sectorId'])) {
            $q->whereRaw('mv."sector_id" = ?', [$filters['sectorId']]);
        }

        if (!empty($filters['vehicleId'])) {
            $q->where(function ($qq) use ($filters) {
                $qq->whereRaw('mv."vehicle_id" = ?', [$filters['vehicleId']])
                    ->orWhereRaw('mv."requestVehicleId" = ?', [$filters['vehicleId']]);
            });
        }

        if (!empty($filters['workshopId'])) {
            $q->where(function ($qq) use ($filters) {
                $qq->whereRaw('mv."workshop_id" = ?', [$filters['workshopId']])
                    ->orWhereRaw('mv."requestWorkshopId" = ?', [$filters['workshopId']]);
            });
        }

        if (!empty($filters['issueTypeId'])) {
            $issueTypeJson = json_encode([(int) $filters['issueTypeId']]);

            $q->where(function ($qq) use ($issueTypeJson) {
                $qq->whereRaw('mv."issue_type"::jsonb @> ?::jsonb', [$issueTypeJson])
                    ->orWhereRaw('mv."requestIssueTypeId"::jsonb @> ?::jsonb', [$issueTypeJson]);
            });
        }

        if (!empty($filters['mechanicId'])) {
            $q->whereRaw('mv."mechanic_id" = ?', [$filters['mechanicId']]);
        }

        if (!empty($filters['jobStatus'])) {
            $q->whereRaw('LOWER(mv."status"::text) = ?', [strtolower($filters['jobStatus'])]);
        }

        if (!empty($filters['requestStatus'])) {
            $q->whereRaw('LOWER(mv."requestStatus"::text) = ?', [strtolower($filters['requestStatus'])]);
        }

        if (!empty($filters['status'])) {
            $q->whereRaw('LOWER(mv."status"::text) = ?', [strtolower($filters['status'])]);
        }

        if (!empty($filters['priority'])) {
            $q->whereRaw('LOWER(mv."requestPriority"::text) = ?', [strtolower($filters['priority'])]);
        }

        return $q
            ->orderByRaw('MAX(mv."job_date") DESC')
            ->get();
    }

    private function requestRows(array $filters, string $start, string $end): Collection
    {
        $q = DB::table('t_vehicle_maintenance_requests as mr')
            ->leftJoin('t_vehicles as v', 'v.id', '=', 'mr.vehicle_id')
            ->leftJoin('t_workshops as w', 'w.id', '=', 'mr.workshop_id')
            //->leftJoin('issue_types as it', 'it.id', '=', 'mr.issue_type')
            ->leftJoin('sales_employees_flat as d', 'd.id', '=', 'mr.driver_id')
            ->selectRaw('
                mr."id" AS request_id,
                mr."vehicle_id" AS vehicle_id,
                v."tVehicleNo" AS vehicle_no,
                v."numberPlate" AS number_plate,
                v."companyId" AS company_id,

                mr."driver_id" AS driver_id,
                d."employeeName" AS driver_name,

                mr."workshop_id" AS workshop_id,
                w."workshop_name" AS workshop_name,

                mr."request_date" AS request_date,
                (mr."issue_type"::jsonb ->> 0)::bigint AS issue_type_id,

                (
                    SELECT string_agg(it2."name", chr(44) || chr(32) ORDER BY it2."id")
                    FROM jsonb_array_elements_text(mr."issue_type"::jsonb) AS x(issue_type_id)
                    LEFT JOIN issue_types it2
                        ON it2."id" = x.issue_type_id::bigint
                ) AS issue_type_name,

                mr."issue_type_raw" AS issue_type_raw,
                mr."priority" AS priority,
                mr."status" AS status,
                mr."estimated_cost" AS estimated_cost,
                mr."description" AS description,
                mr."created_at" AS created_at
            ')
            ->whereNull('mr.deleted_at')
            ->whereBetween('mr.request_date', [
                Carbon::parse($start)->toDateString(),
                Carbon::parse($end)->toDateString(),
            ]);

        if (!empty($filters['companyId'])) {
            $q->whereRaw('v."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['vehicleId'])) {
            $q->where('mr.vehicle_id', $filters['vehicleId']);
        }

        if (!empty($filters['workshopId'])) {
            $q->where('mr.workshop_id', $filters['workshopId']);
        }

        if (!empty($filters['issueTypeId'])) {
            $q->whereRaw('mr."issue_type"::jsonb @> ?::jsonb', [
                json_encode([(int) $filters['issueTypeId']])
            ]);
        }

        if (!empty($filters['requestStatus'])) {
            $q->whereRaw('LOWER(mr."status"::text) = ?', [strtolower($filters['requestStatus'])]);
        }

        if (!empty($filters['status'])) {
            $q->whereRaw('LOWER(mr."status"::text) = ?', [strtolower($filters['status'])]);
        }

        if (!empty($filters['priority'])) {
            $q->whereRaw('LOWER(mr."priority"::text) = ?', [strtolower($filters['priority'])]);
        }

        if (!empty($filters['sectorId']) && Schema::hasColumn('t_vehicle_maintenance_requests', 'sector_id')) {
            $q->where('mr.sector_id', $filters['sectorId']);
        }

        return $q
            ->orderByDesc('mr.request_date')
            ->get();
    }

    private function completedJobRows(Collection $jobs): Collection
{
    return $jobs
        ->filter(function ($row) {
            return in_array(
                $this->normalizeStatus($row->job_status ?? null),
                ['complete', 'completed'],
                true
            );
        })
        ->values();
}

private function validRequestRows(Collection $requests): Collection
{
    return $requests
        ->filter(function ($row) {
            return $this->normalizeStatus($row->status ?? null) === 'valid';
        })
        ->values();
}
private function summary(Collection $jobs, Collection $requests): array
{
    $completedJobs = $this->completedJobRows($jobs);

    $totalCost = $completedJobs->sum(fn ($row) => (float) $row->grand_total);

    return [
        'totalRequests' => $requests->count(),
        'totalJobs' => $jobs->count(),
        'totalVehicles' => $jobs->pluck('vehicle_id')->filter()->unique()->count(),
        'totalWorkshops' => $jobs->pluck('workshop_id')->filter()->unique()->count(),
        'totalIssueTypes' => $jobs->pluck('issue_type_id')->filter()->unique()->count(),
        'totalMechanics' => $jobs->pluck('mechanic_id')->filter()->unique()->count(),

        // Cost calculation only completed jobs
        'totalLaborCost' => round((float) $completedJobs->sum(fn ($row) => (float) $row->labor_cost), 2),
        'totalPartsCost' => round((float) $completedJobs->sum(fn ($row) => (float) $row->parts_cost), 2),
        'totalOtherCost' => round((float) $completedJobs->sum(fn ($row) => (float) $row->other_cost), 2),
        'totalDiscount' => round((float) $completedJobs->sum(fn ($row) => (float) $row->discount), 2),
        'totalTax' => round((float) $completedJobs->sum(fn ($row) => (float) $row->tax), 2),
        'totalMaintenanceCost' => round((float) $totalCost, 2),

        // Average only completed jobs
        'averageJobCost' => $completedJobs->count() > 0
            ? round((float) ($totalCost / $completedJobs->count()), 2)
            : 0,

        'totalPartsCount' => (int) $completedJobs->sum(fn ($row) => (int) $row->parts_count),
        'totalPartsQuantity' => round((float) $completedJobs->sum(fn ($row) => (float) $row->parts_quantity), 2),
        'totalPartsPrice' => round((float) $completedJobs->sum(fn ($row) => (float) $row->parts_total_price), 2),

        'openJobs' => $this->countStatus($jobs, 'job_status', ['open', 'pending']),
        'inProgressJobs' => $this->countStatus($jobs, 'job_status', ['in_progress', 'in progress', 'processing', 'running']),
        'completedJobs' => $this->countStatus($jobs, 'job_status', ['complete', 'completed']),
        'billedJobs' => $this->countStatus($jobs, 'job_status', ['billed', 'bill', 'bild']),
        'cancelledJobs' => $this->countStatus($jobs, 'job_status', ['cancelled', 'canceled', 'declined']),

        'openRequests' => $this->countStatus($requests, 'status', ['open', 'pending', 'submitted']),
        'approvedRequests' => $this->countStatus($requests, 'status', ['approved', 'valid']),
        'completedRequests' => $this->countStatus($requests, 'status', ['complete', 'completed']),
        'cancelledRequests' => $this->countStatus($requests, 'status', ['cancelled', 'canceled', 'declined']),
    ];
}

private function cards(array $summary): array
{
    return [
        [
            'key' => 'totalRequests',
            'label' => 'Total Requests',
            'value' => $summary['totalRequests'],
        ],
        [
            'key' => 'totalJobs',
            'label' => 'Total Jobs',
            'value' => $summary['totalJobs'],
        ],
        [
            'key' => 'totalVehicles',
            'label' => 'Maintenance Vehicles',
            'value' => $summary['totalVehicles'],
        ],
        [
            'key' => 'openJobs',
            'label' => 'Open Jobs',
            'value' => $summary['openJobs'],
        ],
        [
            'key' => 'inProgressJobs',
            'label' => 'In Progress Jobs',
            'value' => $summary['inProgressJobs'],
        ],
        [
            'key' => 'completedJobs',
            'label' => 'Completed Jobs',
            'value' => $summary['completedJobs'],
        ],
        [
            'key' => 'billedJobs',
            'label' => 'Billed Jobs',
            'value' => $summary['billedJobs'],
        ],
        [
            'key' => 'totalMaintenanceCost',
            'label' => 'Maintenance Cost',
            'value' => $summary['totalMaintenanceCost'],
        ],
        [
            'key' => 'totalPartsCost',
            'label' => 'Parts Cost',
            'value' => $summary['totalPartsCost'],
        ],
        [
            'key' => 'averageJobCost',
            'label' => 'Average Job Cost',
            'value' => $summary['averageJobCost'],
        ],
    ];
}

    private function requestCards(Collection $requests): array
    {
        return [
            ['key' => 'totalRequests', 'label' => 'Total Requests', 'value' => $requests->count()],
            ['key' => 'openRequests', 'label' => 'Open Requests', 'value' => $this->countStatus($requests, 'status', ['open', 'pending', 'submitted'])],
            ['key' => 'approvedRequests', 'label' => 'Approved Requests', 'value' => $this->countStatus($requests, 'status', ['approved', 'valid'])],
            ['key' => 'completedRequests', 'label' => 'Completed Requests', 'value' => $this->countStatus($requests, 'status', ['complete', 'completed'])],
            ['key' => 'cancelledRequests', 'label' => 'Cancelled Requests', 'value' => $this->countStatus($requests, 'status', ['cancelled', 'canceled', 'declined'])],
        ];
    }

    private function maintenanceCards(array $summary): array
    {
        return [
            ['key' => 'totalJobs', 'label' => 'Total Maintenance', 'value' => $summary['totalJobs']],
            ['key' => 'openJobs', 'label' => 'Open', 'value' => $summary['openJobs']],
            ['key' => 'completedJobs', 'label' => 'Completed', 'value' => $summary['completedJobs']],
            ['key' => 'billedJobs', 'label' => 'Billed', 'value' => $summary['billedJobs']],
            ['key' => 'partsCost', 'label' => 'Parts Cost', 'value' => $summary['totalPartsCost']],
            ['key' => 'grandTotal', 'label' => 'Total Cost', 'value' => $summary['totalMaintenanceCost']],
        ];
    }

    private function vehicleWiseMaintenance(Collection $jobs, int $limit = 50): array
    {
        return $jobs
            ->groupBy(fn ($row) => (int) $row->vehicle_id)
            ->map(function ($rows, $vehicleId) {
                $first = $rows->first();

                return [
                    'vehicleId' => (int) $vehicleId,
                    'vehicleNo' => $first->vehicle_no,
                    'numberPlate' => $first->number_plate,
                    'vehicleStatus' => $first->vehicle_status,

                    'totalJobs' => $rows->count(),
                    'openJobs' => $this->countStatus($rows, 'job_status', ['open', 'pending']),
                    'completedJobs' => $this->countStatus($rows, 'job_status', ['complete', 'completed', 'approved']),
                    'billedJobs' => $this->countStatus($rows, 'job_status', ['billed', 'bill', 'bild']),

                    'laborCost' => round((float) $rows->sum(fn ($row) => (float) $row->labor_cost), 2),
                    'partsCost' => round((float) $rows->sum(fn ($row) => (float) $row->parts_cost), 2),
                    'otherCost' => round((float) $rows->sum(fn ($row) => (float) $row->other_cost), 2),
                    'maintenanceCost' => round((float) $rows->sum(fn ($row) => (float) $row->grand_total), 2),
                ];
            })
            ->sortByDesc('maintenanceCost')
            ->take($limit)
            ->values()
            ->toArray();
    }

    private function topMaintenance(Collection $jobs): array
{
    return collect($this->vehicleWiseMaintenance($jobs, 10))
        ->map(function ($row) {
            $maintenanceCost = round((float) ($row['maintenanceCost'] ?? 0), 2);

            return [
                'vehicleId' => $row['vehicleId'],
                'vehicleNo' => $row['vehicleNo'],

                // chart/table value support
                'value' => $maintenanceCost,

                'numberPlate' => $row['numberPlate'],
                'vehicleStatus' => $row['vehicleStatus'],

                'totalJobs' => $row['totalJobs'],
                'openJobs' => $row['openJobs'],
                'completedJobs' => $row['completedJobs'],
                'billedJobs' => $row['billedJobs'],

                'laborCost' => $row['laborCost'],
                'partsCost' => $row['partsCost'],
                'otherCost' => $row['otherCost'],
                'maintenanceCost' => $maintenanceCost,
            ];
        })
        ->values()
        ->toArray();
}

    private function jobStatusWise(Collection $jobs): array
    {
        $items = [
            [
                'status' => 'open',
                'aliases' => ['open', 'pending'],
            ],
            [
                'status' => 'in_progress',
                'aliases' => ['in_progress', 'in progress', 'processing', 'running'],
            ],
            [
                'status' => 'completed',
                'aliases' => ['complete', 'completed'],
            ],
            [
                'status' => 'billed',
                'aliases' => ['billed', 'bill', 'bild'],
            ],
        ];

        return collect($items)
            ->map(function ($item) use ($jobs) {
                $aliases = collect($item['aliases'])
                    ->map(fn ($status) => $this->normalizeStatus($status))
                    ->toArray();

                $rows = $jobs->filter(function ($row) use ($aliases) {
                    return in_array(
                        $this->normalizeStatus($row->job_status ?? null),
                        $aliases,
                        true
                    );
                });

                return [
                    'status' => $item['status'],
                    'count' => $rows->count(),
                    'cost' => round((float) $rows->sum(fn ($row) => (float) $row->grand_total), 2),
                ];
            })
            ->values()
            ->toArray();
    }

    private function requestStatusWise(Collection $requests): array
    {
        return $requests
            ->groupBy(fn ($row) => $this->normalizeStatus($row->status))
            ->map(fn ($rows, $status) => [
                'status' => $status ?: 'unknown',
                'count' => $rows->count(),
                'estimatedCost' => round((float) $rows->sum(fn ($row) => (float) $row->estimated_cost), 2),
            ])
            ->values()
            ->toArray();
    }

    private function requestPriorityWise(Collection $requests): array
    {
        return $requests
            ->groupBy(fn ($row) => $this->normalizeStatus($row->priority))
            ->map(fn ($rows, $priority) => [
                'priority' => $priority ?: 'unknown',
                'count' => $rows->count(),
            ])
            ->values()
            ->toArray();
    }

    private function requestVehicleWise(Collection $requests): array
    {
        return $requests
            ->groupBy(fn ($row) => (int) $row->vehicle_id)
            ->map(function ($rows, $vehicleId) {
                $first = $rows->first();

                return [
                    'vehicleId' => (int) $vehicleId,
                    'vehicleNo' => $first->vehicle_no,
                    'numberPlate' => $first->number_plate,
                    'requests' => $rows->count(),
                    'estimatedCost' => round((float) $rows->sum(fn ($row) => (float) $row->estimated_cost), 2),
                ];
            })
            ->sortByDesc('requests')
            ->take(10)
            ->values()
            ->toArray();
    }

    private function workshopWise(Collection $jobs): array
    {
        return $jobs
            ->groupBy(fn ($row) => $row->workshop_name ?: 'Unknown')
            ->map(fn ($rows, $workshop) => [
                'workshop' => $workshop,
                'jobs' => $rows->count(),
                'cost' => round((float) $rows->sum(fn ($row) => (float) $row->grand_total), 2),
            ])
            ->sortByDesc('cost')
            ->take(10)
            ->values()
            ->toArray();
    }

    private function issueTypeWise(Collection $jobs): array
    {
        return $jobs
            ->groupBy(fn ($row) => $row->issue_type_name ?: 'Unknown')
            ->map(fn ($rows, $issueType) => [
                'issueType' => $issueType,
                'jobs' => $rows->count(),
                'cost' => round((float) $rows->sum(fn ($row) => (float) $row->grand_total), 2),
            ])
            ->sortByDesc('jobs')
            ->take(10)
            ->values()
            ->toArray();
    }

    private function mechanicWise(Collection $jobs): array
    {
        return $jobs
            ->groupBy(fn ($row) => $row->mechanic_name ?: 'Unknown')
            ->map(fn ($rows, $mechanic) => [
                'mechanic' => $mechanic,
                'jobs' => $rows->count(),
                'cost' => round((float) $rows->sum(fn ($row) => (float) $row->grand_total), 2),
            ])
            ->sortByDesc('jobs')
            ->take(10)
            ->values()
            ->toArray();
    }

    private function monthWise(Collection $jobs): array
    {
        return $jobs
            ->groupBy(fn ($row) => $row->job_date ? Carbon::parse($row->job_date)->format('Y-m') : 'Unknown')
            ->map(fn ($rows, $month) => [
                'month' => $month,
                'jobs' => $rows->count(),
                'cost' => round((float) $rows->sum(fn ($row) => (float) $row->grand_total), 2),
            ])
            ->sortKeys()
            ->values()
            ->toArray();
    }

    private function costBreakdown(Collection $jobs): array
    {
        return [
            ['label' => 'Labor Cost', 'value' => round((float) $jobs->sum(fn ($row) => (float) $row->labor_cost), 2)],
            ['label' => 'Parts Cost', 'value' => round((float) $jobs->sum(fn ($row) => (float) $row->parts_cost), 2)],
            ['label' => 'Other Cost', 'value' => round((float) $jobs->sum(fn ($row) => (float) $row->other_cost), 2)],
            ['label' => 'Discount', 'value' => round((float) $jobs->sum(fn ($row) => (float) $row->discount), 2)],
            ['label' => 'Tax', 'value' => round((float) $jobs->sum(fn ($row) => (float) $row->tax), 2)],
        ];
    }

    private function recentMaintenance(Collection $jobs, int $limit = 50): array
    {
        return $jobs
            ->sortByDesc('job_date')
            ->take($limit)
            ->map(function ($row) {
                return [
                    'jobId' => (int) $row->job_id,
                    'jobNo' => $row->job_no,
                    'jobDate' => $row->job_date,
                    'jobTitle' => $row->job_title,

                    'maintenanceRequestId' => $row->maintenance_request_id,
                    'requestDate' => $row->request_date,
                    'requestStatus' => $row->request_status,
                    'requestPriority' => $row->request_priority,

                    'vehicleId' => $row->vehicle_id ? (int) $row->vehicle_id : null,
                    'vehicleNo' => $row->vehicle_no,
                    'numberPlate' => $row->number_plate,

                    'workshopId' => $row->workshop_id ? (int) $row->workshop_id : null,
                    'workshopName' => $row->workshop_name,

                    'issueTypeId' => $row->issue_type_id ? (int) $row->issue_type_id : null,
                    'issueTypeName' => $row->issue_type_name,

                    'mechanicId' => $row->mechanic_id ? (int) $row->mechanic_id : null,
                    'mechanicName' => $row->mechanic_name,

                    'status' => $row->job_status,

                    'laborCost' => round((float) $row->labor_cost, 2),
                    'partsCost' => round((float) $row->parts_cost, 2),
                    'otherCost' => round((float) $row->other_cost, 2),
                    'discount' => round((float) $row->discount, 2),
                    'tax' => round((float) $row->tax, 2),
                    'grandTotal' => round((float) $row->grand_total, 2),

                    'partsCount' => (int) $row->parts_count,
                    'partsQuantity' => round((float) $row->parts_quantity, 2),
                    'partsTotalPrice' => round((float) $row->parts_total_price, 2),
                ];
            })
            ->values()
            ->toArray();
    }

    private function countStatus(Collection $rows, string $field, array $statuses): int
    {
        $statuses = collect($statuses)
            ->map(fn ($status) => $this->normalizeStatus($status))
            ->toArray();

        return $rows
            ->filter(fn ($row) => in_array($this->normalizeStatus($row->{$field} ?? null), $statuses, true))
            ->count();
    }

    private function normalizeStatus($value): string
    {
        return str_replace([' ', '-'], '_', strtolower((string) $value));
    }
}
