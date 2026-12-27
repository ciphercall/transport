<?php

namespace App\Http\Controllers\Api\Integration;

use App\Http\Controllers\Controller;
use App\Models\IssueType;
use App\Models\TVehicle;
use App\Models\TVehicleMaintenanceJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

class ScmVehicleController extends Controller
{
    public function getActiveVehicleRaw()
{
    try {
        $vehicles = TVehicle::query()
            ->where('status', 'active')
            ->select([
                'id',
                'tVehicleNo',
                'purchaseDate',
                'numberPlate',
            ])
            ->orderBy('id', 'asc')
            ->get()
            ->map(function ($vehicle) {
                return [
                    'id'          => $vehicle->id,
                    'tVehicleNo'  => $vehicle->tVehicleNo,
                    'purchaseDate'=> $vehicle->purchaseDate
                        ? $vehicle->purchaseDate->format('Y-m-d')
                        : null,
                    'numberPlate' => $vehicle->numberPlate,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $vehicles,
        ], 200);

    } catch (\Throwable $e) {
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function getVehicleLastFiveMaintenanceData($vehicleId)
{
    try {
        /*
        |--------------------------------------------------------------------------
        | Validate Vehicle ID
        |--------------------------------------------------------------------------
        */

        $vehicleId = (int) $vehicleId;

        if ($vehicleId <= 0) {
            return response()->json([
                'success' => false,
                'message' => 'Valid vehicle id is required.',
            ], 422);
        }

        $issueName = function ($value) {
            if ($value === null || $value === '') {
                return null;
            }

            if (is_array($value)) {
                $rawIds = $value;
            } else {
                $decoded = json_decode($value, true);

                $rawIds = is_array($decoded)
                    ? $decoded
                    : [$value];
            }

            $ids = collect($rawIds)
                ->map(fn ($id) => (int) $id)
                ->filter(fn ($id) => $id > 0)
                ->unique()
                ->values()
                ->all();

            if (empty($ids)) {
                return null;
            }

            return IssueType::query()
                ->whereIn('id', $ids)
                ->pluck('name')
                ->filter()
                ->implode(', ');
        };

        /*
        |--------------------------------------------------------------------------
        | Maintenance Job Parts
        |--------------------------------------------------------------------------
        */

        $jobParts = function ($jobId) {
            return DB::table('t_vehicle_maintenance_parts as mp')
                ->leftJoin(
                    'products as p',
                    'p.id',
                    '=',
                    'mp.part_id'
                )
                ->where(
                    'mp.maintenance_job_id',
                    $jobId
                )
                ->whereNull('mp.deleted_at')
                ->select([
                    'mp.id',
                    'mp.part_id',
                    'mp.part_name',
                    'mp.unit',
                    'mp.quantity',
                    'mp.unit_price',
                    'mp.total_price',
                    'p.productName',
                ])
                ->orderBy('mp.id')
                ->get()
                ->map(function ($part) {
                    $quantity = (float) (
                        $part->quantity ?? 0
                    );

                    $unitPrice = (float) (
                        $part->unit_price ?? 0
                    );

                    $totalPrice = $part->total_price !== null
                        ? (float) $part->total_price
                        : $quantity * $unitPrice;

                    return [
                        'id' => $part->id,

                        'part_id' => $part->part_id,

                        'name' => $part->part_name
                            ?: $part->productName,

                        'unit' => $part->unit,

                        'qty' => $quantity,

                        'price' => $unitPrice,

                        'total_price' => $totalPrice,
                    ];
                })
                ->values();
        };

        /*
        |--------------------------------------------------------------------------
        | Last 5 Maintenance Jobs
        |--------------------------------------------------------------------------
        */

        $maintenanceJobs = TVehicleMaintenanceJob::query()
            ->with([
                'workshop:id,workshop_name',

                'employee:id,employeeId,employeeName',

                'vendor:id,tradeName',
            ])
            ->where('vehicle_id', $vehicleId)

            /*
            |--------------------------------------------------------------------------
            | Soft Delete support
            |--------------------------------------------------------------------------
            */

            ->whereNull('deleted_at')

            /*
            |--------------------------------------------------------------------------
            | Latest 5 Jobs
            |--------------------------------------------------------------------------
            */

            ->orderByDesc('job_date')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(function ($job) use (
                $issueName,
                $jobParts
            ) {
                return [
                    'id' => $job->id,

                    'date' => $job->job_date
                        ?->format('Y-m-d'),

                    'job_no' => $job->job_no,

                    'job_title' => $job->job_title,

                    'job_type' => $job->job_type,

                    'issue_type_id' => $job->issue_type,

                    'issue_type' => $issueName(
                        $job->issue_type
                    ),

                    'status' => $job->status,

                    'labor_cost' => (float) (
                        $job->labor_cost ?? 0
                    ),

                    'parts_cost' => (float) (
                        $job->parts_cost ?? 0
                    ),

                    'other_cost' => (float) (
                        $job->other_cost ?? 0
                    ),

                    'discount' => (float) (
                        $job->discount ?? 0
                    ),

                    'tax' => (float) (
                        $job->tax ?? 0
                    ),

                    'grand_total' => (float) (
                        $job->grand_total ?? 0
                    ),

                    'workshop' => $job->workshop
                        ?->workshop_name,

                    'mechanic' => $job->employee
                        ?->employeeName,

                    'performed_by' => $job->vendor
                        ?->tradeName,

                    'remarks' => $job->remarks
                        ?? $job->description
                        ?? null,

                    'parts' => $jobParts(
                        $job->id
                    ),
                ];
            })
            ->values();

        return response()->json([
            'success' => true,

            'message' =>
                'Vehicle last five maintenance jobs loaded successfully.',

            'vehicleId' => $vehicleId,

            'total' => $maintenanceJobs->count(),

            'data' => [
                'maintenanceInfo' => $maintenanceJobs,
            ],
        ]);

    } catch (Throwable $e) {
        report($e);

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Vehicle maintenance history failed.', 500);
    }
}


public function getEmployeeList(Request $request)
{
    $query = DB::table('sales_employees_flat as sef')
        ->leftJoin('account_ledger_name as aln', function ($join) {
            $join->on('aln.partyId', '=', 'sef.employeeId')
                ->where('aln.partyType', '=', 'E')
                ->whereNull('aln.deleted_at');
        })
        ->select([
            'sef.id',
            'sef.employeeId',
            'sef.employeeName',
            'sef.phone_number',
            'sef.companyName',
            'sef.sectorName',
            'sef.departmentName',
            'sef.designationName',
            'sef.status',

            DB::raw(
                'COALESCE(aln.current_balance, 0) as current_balance'
            ),

            DB::raw(
                'aln.id as ledger_id'
            ),

            DB::raw(
                'aln.name as ledger_name'
            ),

            DB::raw(
                'CASE
                    WHEN aln.id IS NOT NULL
                    THEN true
                    ELSE false
                END as has_ledger'
            ),
        ]);

    if ($request->filled('employeeId')) {
        $query->where(
            'sef.employeeId',
            $request->employeeId
        );
    }

    $data = $query
        ->orderBy('sef.employeeName')
        ->get();

    return response()->json([
        'success' => true,
        'data' => $data,
    ]);
}

public function getDriverList(Request $request)
{
    $query = DB::table('sales_employees_flat as sef')
        ->leftJoin('account_ledger_name as aln', function ($join) {
            $join->on('aln.partyId', '=', 'sef.employeeId')
                ->where('aln.partyType', '=', 'E')
                ->whereNull('aln.deleted_at');
        })

        /*
        |--------------------------------------------------------------------------
        | Only Production Farm Department
        |--------------------------------------------------------------------------
        */
        ->whereRaw(
            'LOWER(TRIM(sef."departmentName")) = ?',
            ['production farm']
        )

        ->select([
            'sef.id',
            'sef.employeeId',
            'sef.employeeName',
            'sef.phone_number',
            'sef.companyName',
            'sef.sectorName',
            'sef.departmentName',
            'sef.designationName',
            'sef.status',

            DB::raw(
                'COALESCE(aln.current_balance, 0) as current_balance'
            ),

            DB::raw(
                'aln.id as ledger_id'
            ),

            DB::raw(
                'aln.name as ledger_name'
            ),

            DB::raw(
                'CASE
                    WHEN aln.id IS NOT NULL
                    THEN true
                    ELSE false
                END as has_ledger'
            ),
        ]);

    if ($request->filled('employeeId')) {
        $query->where(
            'sef.employeeId',
            $request->employeeId
        );
    }

    $data = $query
        ->orderBy('sef.employeeName')
        ->get();

    return response()->json([
        'success' => true,
        'total' => $data->count(),
        'data' => $data,
    ]);
}


 public function getIssueTypeList0000()
{
    $data = IssueType::query()
        ->select([
            'id',
            'name',
        ])
        ->where('is_active', true)
        ->whereNull('deleted_at')
        ->orderByRaw('COALESCE(sort_order, 0) ASC')
        ->orderBy('name')
        ->get();

    return response()->json([
        'success' => true,
        'message' => 'Issue type list loaded successfully.',
        'data' => $data,
    ]);
}


public function getIssueTypeList()
{
    $data = IssueType::query()
        ->select([
            'id',
            'name',
        ])
        ->whereNull('deleted_at')
        ->orderBy('id', 'desc')
        ->get();

    return response()->json([
        'success' => true,
        'message' => 'Issue type list loaded successfully.',
        'data' => $data,
    ]);
}
}