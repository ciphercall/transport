<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Models\TVehicleMaintenanceRequest;
use App\Http\Resources\Transport\TVehicleMaintenanceRequestResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\TVehicleMaintenanceJob;
use App\Models\IssueType;
use App\Models\Product;
use Throwable;

class TVehicleMaintenanceRequestController extends Controller
{

    public function index(Request $r)
    {
        // $start_date = $r->start_date ?? now()->subMonth()->format('Y-m-d');
        $start_date = $r->start_date ?? now()->subYear()->format('Y-m-d');
        $end_date = $r->end_date ?? now()->format('Y-m-d');

            /*
        |--------------------------------------------------------------------------
        | Multi ID Helper
        |--------------------------------------------------------------------------
        */
        $makeIds = function ($value) {
            if ($value === null || $value === '') {
                return [];
            }

            if (is_array($value)) {
                $ids = $value;
            } else {
                $value = trim((string) $value);

                if ($value === '' || strtolower($value) === 'all') {
                    return [];
                }

                $ids = explode(',', $value);
            }

            return collect($ids)
                ->map(fn ($id) => trim((string) $id))
                ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
                ->unique()
                ->values()
                ->all();
        };


        $q = TVehicleMaintenanceRequest::query();

        if ($r->filled('vehicle_id')) {
            $vehicleIds = $makeIds($r->vehicle_id);

            if (!empty($vehicleIds)) {
                $q->whereIn('vehicle_id', $vehicleIds);
            }
        }
        if ($r->workshop_id) $q->where('workshop_id', $r->workshop_id);
        if ($r->filled('driver_id')) {
            $driverIds = $makeIds($r->driver_id);

            if (!empty($driverIds)) {
                $q->whereIn('driver_id', $driverIds);
            }
        }
        // if ($r->issue_type) $q->where('issue_type', $r->issue_type);

        $issueTypeIds = $this->normalizeIssueTypeIds(
            $r->input('issue_type', $r->input('issueType', $r->input('issueTypes')))
        );

        if (!empty($issueTypeIds)) {
            $q->where(function ($qq) use ($issueTypeIds) {
                foreach ($issueTypeIds as $id) {
                    $qq->orWhereJsonContains('issue_type', $id);
                }
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Requested Parts / Product Filter
        |--------------------------------------------------------------------------
        */
        $partIds = $makeIds(
            $r->input('part_id', $r->input('product_id', $r->input('requested_part_id')))
        );

        if (!empty($partIds)) {
            $q->where(function ($qq) use ($partIds) {
                foreach ($partIds as $partId) {
                    $qq->orWhereRaw("
                        EXISTS (
                            SELECT 1
                            FROM jsonb_array_elements(
                                CASE
                                    WHEN requested_parts IS NULL THEN '[]'::jsonb
                                    WHEN jsonb_typeof(requested_parts) = 'array' THEN requested_parts
                                    ELSE '[]'::jsonb
                                END
                            ) AS part(item)
                            WHERE part.item->>'partId' = ?
                            OR part.item->>'part_id' = ?
                            LIMIT 1
                        )
                    ", [(string) $partId, (string) $partId]);
                }
            });
        }

        if ($start_date && $end_date) {
            $q->whereBetween('request_date', [$start_date, $end_date]);
        }

        /*
        |--------------------------------------------------------------------------
        | Status Count - all filtered data wise, without status filter
        |--------------------------------------------------------------------------
        */
        $statusCounts = (clone $q)
        ->select('status')
        ->selectRaw('COUNT(*) as total')
        ->groupBy('status')
        ->pluck('total', 'status')
        ->map(fn ($total) => (int) $total)
        ->toArray();

        $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;

        //Total Estimated Cost

        $totalEstimatedCost = (clone $q)
        ->selectRaw('COALESCE(SUM(estimated_cost), 0) as total_estimated_cost')
        ->value('total_estimated_cost');


        if ($r->status) {
            $q->where('status', $r->status);
        }

        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        // return TVehicleMaintenanceRequestResource::collection($rows);
        return TVehicleMaintenanceRequestResource::collection($rows)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
                'totalEstimatedCost' => (float) ($totalEstimatedCost ?? 0),
            ],
        ]);
    }

    public function store(Request $r)
    {
        DB::beginTransaction();
        try {

            $issueTypeIds = $this->normalizeIssueTypeIds(
                $r->input('issue_type', $r->input('issueType', $r->input('issueTypes', [])))
            );

            $r->merge([
                'issue_type' => $issueTypeIds,
                'cr_by' => auth()->user()->id,
            ]);
            // $r->merge(['cr_by' => auth()->user()->id]);
            $row = TVehicleMaintenanceRequest::create($r->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new TVehicleMaintenanceRequestResource($row)]);
        } catch (\Throwable $th) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $th->getMessage()], 500);
        }
    }

    public function show0000($id)
    {
        $row = TVehicleMaintenanceRequest::findOrFail($id);
        return new TVehicleMaintenanceRequestResource($row);
    }

    public function show($id)
    {
        $row = TVehicleMaintenanceRequest::findOrFail($id);

        $requestedParts = collect($row->requested_parts ?? []);

        $partIds = $requestedParts
            ->map(fn ($p) => $p['partId'] ?? $p['part_id'] ?? null)
            ->filter()
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values();

        $products = $partIds->isEmpty()
            ? collect()
            : Product::query()
                ->leftJoin('child_categories as cc', 'cc.id', '=', 'products.childCategoryId')
                ->whereIn('products.id', $partIds)
                ->get([
                    'products.id',
                    'products.childCategoryId',
                    'cc.childCategoryName',
                ])
                ->keyBy('id');

        $requestedPartsWithChild = $requestedParts
            ->map(function ($part) use ($products) {
                $partId = (int) ($part['partId'] ?? $part['part_id'] ?? 0);
                $product = $products->get($partId);

                $part['childCategoryId'] = $product->childCategoryId ?? null;
                $part['childCategoryName'] = $product->childCategoryName ?? null;

                return $part;
            })
            ->values()
            ->all();

        $productType = $products
            ->filter(fn ($p) => $p->childCategoryId)
            ->map(fn ($p) => [
                'id' => $p->childCategoryId,
                'name' => $p->childCategoryName,
            ])
            ->unique('id')
            ->values()
            ->all();

        $data = (new TVehicleMaintenanceRequestResource($row))->toArray(request());

        $data['requested_parts'] = $requestedPartsWithChild;

        $finalData = [];

        foreach ($data as $key => $value) {
            $finalData[$key] = $value;

            if ($key === 'status') {
                $finalData['productType'] = $productType;
            }
        }

        return response()->json([
            'data' => $finalData,
        ]);
    }

    public function update(Request $r, $id)
    {
        $row = TVehicleMaintenanceRequest::findOrFail($id);
       // $r->merge(['app_by' => auth()->user()->id]);
        $issueTypeIds = $this->normalizeIssueTypeIds(
            $r->input('issue_type', $r->input('issueType', $r->input('issueTypes', $row->issue_type)))
        );

        $r->merge([
            'issue_type' => $issueTypeIds,
            'app_by' => auth()->user()->id,
        ]);

        $row->update($r->all());
        return response()->json(['success' => true, 'data' => new TVehicleMaintenanceRequestResource($row)]);
    }

    public function destroy($id)
    {
        TVehicleMaintenanceRequest::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }

    // ✅ Status Update (Fast Toggle or Set)
    public function updateStatus(Request $r, $id)
    {
        $row = TVehicleMaintenanceRequest::findOrFail($id);
        $row->status = $r->status ?? 'pending';
        // $row->app_by = $r->app_by ?? null;
        $row->app_by = auth()->user()->id;
        $row->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TVehicleMaintenanceRequestResource($row),
        ]);
    }

    //getVehicleLastTwoMaintenanceData


    public function getVehicleLastTwoMaintenanceData000(Request $request, $vehicleId)
    {
        try {

            $issueName = function ($value) {
                $ids = collect(is_array($value) ? $value : (json_decode($value, true) ?: [$value]))
                    ->map(fn ($id) => (int) $id)
                    ->filter()
                    ->values()
                    ->all();

                return empty($ids)
                    ? null
                    : IssueType::whereIn('id', $ids)->pluck('name')->implode(', ');
            };

            $vehicleId = (int) $vehicleId;

            if ($vehicleId <= 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Valid vehicle id is required.',
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | Date wise existing request check
            |--------------------------------------------------------------------------
            | Request create page থেকে request_date/date দিলে
            | same vehicle + same date এ request আগে আছে কিনা check হবে.
            */
            $selectedDate = $request->query('request_date') ?: $request->query('date');

            if ($selectedDate && !strtotime($selectedDate)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Valid request date is required.',
                ], 422);
            }

            $alreadyRequestCreated = false;
            $existingRequest = null;

            if ($selectedDate) {
                $existingRequest = TVehicleMaintenanceRequest::query()
                    ->where('vehicle_id', $vehicleId)
                    ->whereDate('request_date', $selectedDate)
                    ->latest('id')
                    ->first();

                $alreadyRequestCreated = (bool) $existingRequest;
            }

            /*
            |--------------------------------------------------------------------------
            | Last 2 Maintenance Jobs
            |--------------------------------------------------------------------------
            */
            $maintenanceJobs = TVehicleMaintenanceJob::query()
                ->with([
                    // 'issueType:id,code,name',
                    'workshop:id,workshop_name',
                    'employee:id,employeeId,employeeName',
                    'vendor:id,tradeName',
                ])
                ->where('vehicle_id', $vehicleId)
                ->latest('job_date')
                ->latest('id')
                ->limit(2)
                ->get()
                ->map(function ($job) use ($issueName) {
                    return [
                        'id' => $job->id,

                        // 5 important columns
                        'date' => $job->job_date?->format('Y-m-d'),
                        'job_no' => $job->job_no,
                        // 'issue_type' => $job->issueType?->name,
                        'issue_type' => $issueName($job->issue_type),
                        'status' => $job->status,
                        'grand_total' => (float) ($job->grand_total ?? 0),

                        // optional extra info
                        'job_title' => $job->job_title,
                        'workshop' => $job->workshop?->workshop_name,
                        'mechanic' => $job->employee?->employeeName,
                        'performed_by' => $job->vendor?->tradeName,
                    ];
                })
                ->values();

            /*
            |--------------------------------------------------------------------------
            | Last 2 Maintenance Requests
            |--------------------------------------------------------------------------
            */
            $maintenanceRequests = TVehicleMaintenanceRequest::query()
                ->with([
                    // 'issueType:id,code,name',
                    'workshop:id,workshop_name',
                    'employee:id,employeeId,employeeName',
                ])
                ->where('vehicle_id', $vehicleId)
                ->latest('request_date')
                ->latest('id')
                ->limit(2)
                ->get()
                ->map(function ($request) use ($issueName) {
                    return [
                        'id' => $request->id,

                        // 5 important columns
                        'date' => $request->request_date?->format('Y-m-d'),
                        // 'issue_type' => $request->issueType?->name,
                        'issue_type' => $issueName($request->issue_type),
                        'priority' => $request->priority,
                        'status' => $request->status,
                        'estimated_cost' => (float) ($request->estimated_cost ?? 0),

                        // optional extra info
                        'description' => $request->description,
                        'workshop' => $request->workshop?->workshop_name,
                        'driver' => $request->employee?->employeeName,
                    ];
                })
                ->values();

            return response()->json([
                'success' => true,
                'message' => 'Vehicle maintenance latest history loaded successfully.',
                'vehicleId' => $vehicleId,

                // date check result
                'requestDate' => $selectedDate,
                'isTrue' => $alreadyRequestCreated,
                'isFalse' => !$alreadyRequestCreated,
                'existingRequestId' => $existingRequest?->id,

                'data' => [
                    'maintenanceInfo' => $maintenanceJobs,
                    'requestIssue' => $maintenanceRequests,
                ],
            ]);

        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Vehicle maintenance history failed.', 500);
        }
    }

    public function getVehicleLastTwoMaintenanceData(Request $request, $vehicleId)
    {
        try {

            $issueName = function ($value) {
                $ids = collect(is_array($value) ? $value : (json_decode($value, true) ?: [$value]))
                    ->map(fn ($id) => (int) $id)
                    ->filter()
                    ->values()
                    ->all();

                return empty($ids)
                    ? null
                    : IssueType::whereIn('id', $ids)->pluck('name')->implode(', ');
            };

                /*
            |--------------------------------------------------------------------------
            | Maintenance Job Parts
            |--------------------------------------------------------------------------
            | t_vehicle_maintenance_parts table theke product/part name, qty, price
            */
            $jobParts = function ($jobId) {
                return DB::table('t_vehicle_maintenance_parts as mp')
                    ->leftJoin('products as p', 'p.id', '=', 'mp.part_id')
                    ->where('mp.maintenance_job_id', $jobId)
                    ->whereNull('mp.deleted_at')
                    ->select([
                        'mp.part_id',
                        'mp.part_name',
                        'mp.unit',
                        'mp.quantity',
                        'mp.unit_price',
                        'mp.total_price',
                        'p.productName',
                    ])
                    ->get()
                    ->map(function ($part) {
                        return [
                            'part_id'     => $part->part_id,
                            'name'        => $part->part_name ?: $part->productName,
                            'unit'        => $part->unit,
                            'qty'         => (float) ($part->quantity ?? 0),
                            'price'       => (float) ($part->unit_price ?? 0),
                            'total_price' => (float) ($part->total_price ?? 0),
                        ];
                    })
                    ->values();
            };
        /*
            |--------------------------------------------------------------------------
            | Maintenance Request Parts
            |--------------------------------------------------------------------------
            | t_vehicle_maintenance_requests.requested_parts JSON theke product/part name, qty, price
            */
            $requestParts = function ($requestedParts) {
                if (!$requestedParts) {
                    return [];
                }

                $parts = is_array($requestedParts)
                    ? $requestedParts
                    : json_decode($requestedParts, true);

                if (!is_array($parts)) {
                    return [];
                }

                return collect($parts)
                    ->map(function ($part) {
                        $qty = (float) (
                            $part['qty']
                            ?? $part['quantity']
                            ?? 0
                        );

                        $price = (float) (
                            $part['price']
                            ?? $part['unit_price']
                            ?? 0
                        );

                        return [
                            'part_id'     => $part['partId']
                                ?? $part['part_id']
                                ?? null,

                            'name'        => $part['name']
                                ?? $part['part_name']
                                ?? null,

                            'unit'        => $part['unit']
                                ?? null,

                            'qty'         => $qty,
                            'price'       => $price,
                            'total_price' => $qty * $price,
                        ];
                    })
                    ->values();
            };

            $vehicleId = (int) $vehicleId;

            if ($vehicleId <= 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Valid vehicle id is required.',
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | Date wise existing request check
            |--------------------------------------------------------------------------
            | Request create page থেকে request_date/date দিলে
            | same vehicle + same date এ request আগে আছে কিনা check হবে.
            */
            $selectedDate = $request->query('request_date') ?: $request->query('date');

            if ($selectedDate && !strtotime($selectedDate)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Valid request date is required.',
                ], 422);
            }

            $alreadyRequestCreated = false;
            $existingRequest = null;

            if ($selectedDate) {
                $existingRequest = TVehicleMaintenanceRequest::query()
                    ->where('vehicle_id', $vehicleId)
                    ->whereDate('request_date', $selectedDate)
                    ->latest('id')
                    ->first();

                $alreadyRequestCreated = (bool) $existingRequest;
            }

            /*
            |--------------------------------------------------------------------------
            | Last 2 Maintenance Jobs
            |--------------------------------------------------------------------------
            */
            $maintenanceJobs = TVehicleMaintenanceJob::query()
                ->with([
                    // 'issueType:id,code,name',
                    'workshop:id,workshop_name',
                    'employee:id,employeeId,employeeName',
                    'vendor:id,tradeName',
                ])
                ->where('vehicle_id', $vehicleId)
                ->latest('job_date')
                ->latest('id')
                ->limit(2)
                ->get()
                ->map(function ($job) use ($issueName, $jobParts) {
                    return [
                        'id' => $job->id,

                        // 5 important columns
                        'date' => $job->job_date?->format('Y-m-d'),
                        'job_no' => $job->job_no,
                        // 'issue_type' => $job->issueType?->name,
                        'issue_type' => $issueName($job->issue_type),
                        'status' => $job->status,
                        'grand_total' => (float) ($job->grand_total ?? 0),

                        // optional extra info
                        'job_title' => $job->job_title,
                        'workshop' => $job->workshop?->workshop_name,
                        'mechanic' => $job->employee?->employeeName,
                        'performed_by' => $job->vendor?->tradeName,
                        // parts info
                        'parts' => $jobParts($job->id),
                    ];
                })
                ->values();

            /*
            |--------------------------------------------------------------------------
            | Last 2 Maintenance Requests
            |--------------------------------------------------------------------------
            */
            $maintenanceRequests = TVehicleMaintenanceRequest::query()
                ->with([
                    // 'issueType:id,code,name',
                    'workshop:id,workshop_name',
                    'employee:id,employeeId,employeeName',
                ])
                ->where('vehicle_id', $vehicleId)
                ->latest('request_date')
                ->latest('id')
                ->limit(2)
                ->get()
                ->map(function ($request) use ($issueName, $requestParts) {
                    return [
                        'id' => $request->id,

                        // 5 important columns
                        'date' => $request->request_date?->format('Y-m-d'),
                        // 'issue_type' => $request->issueType?->name,
                        'issue_type' => $issueName($request->issue_type),
                        'priority' => $request->priority,
                        'status' => $request->status,
                        'estimated_cost' => (float) ($request->estimated_cost ?? 0),

                        // optional extra info
                        'description' => $request->description,
                        'workshop' => $request->workshop?->workshop_name,
                        'driver' => $request->employee?->employeeName,

                        // requested parts info
                        'parts' => $requestParts($request->requested_parts),
                    ];
                })
                ->values();

            return response()->json([
                'success' => true,
                'message' => 'Vehicle maintenance latest history loaded successfully.',
                'vehicleId' => $vehicleId,

                // date check result
                'requestDate' => $selectedDate,
                'isTrue' => $alreadyRequestCreated,
                'isFalse' => !$alreadyRequestCreated,
                'existingRequestId' => $existingRequest?->id,

                'data' => [
                    'maintenanceInfo' => $maintenanceJobs,
                    'requestIssue' => $maintenanceRequests,
                ],
            ]);

        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Vehicle maintenance history failed.', 500);
        }
    }

    //

    public function getValidMaintenanceRequests000(Request $request)
{
    $rows = TVehicleMaintenanceRequest::query()
        ->with([
            'vehicle:id,tVehicleNo',
            'employee:id,employeeId,employeeName',
            'workshop:id,workshop_name',
            'issueType:id,code,name',
            'createdBy:id,name',
            'approvedBy:id,name',
        ])
        ->where('status', 'valid')
        ->latest('id')
        ->get()
        ->map(function ($row) {
            return [
                /*
                |--------------------------------------------------------------------------
                | Main table all columns: t_vehicle_maintenance_requests
                |--------------------------------------------------------------------------
                */
                'id' => $row->id,
                'vehicle_id' => $row->vehicle_id,
                'driver_id' => $row->driver_id,
                'workshop_id' => $row->workshop_id,
                'request_date' => $row->request_date?->format('Y-m-d'),
                'issue_type' => $row->issue_type,
                'description' => $row->description,
                'priority' => $row->priority,
                'status' => $row->status,
                'requested_parts' => $row->requested_parts,
                'estimated_cost' => $row->estimated_cost,
                'approval_note' => $row->approval_note,
                'cr_by' => $row->cr_by,
                'app_by' => $row->app_by,
                'created_at' => $row->created_at?->format('Y-m-d H:i:s'),
                'updated_at' => $row->updated_at?->format('Y-m-d H:i:s'),
                'deleted_at' => $row->deleted_at?->format('Y-m-d H:i:s'),

                /*
                |--------------------------------------------------------------------------
                | Extra relation data
                |--------------------------------------------------------------------------
                */
                'vehicle' => [
                    'id' => $row->vehicle?->id,
                    'tVehicleNo' => $row->vehicle?->tVehicleNo,
                ],

                'employee' => [
                    'id' => $row->employee?->id,
                    'employeeId' => $row->employee?->employeeId,
                    'employeeName' => $row->employee?->employeeName,
                ],

                'workshop' => [
                    'id' => $row->workshop?->id,
                    'workshop_name' => $row->workshop?->workshop_name,
                ],

                'issueType' => [
                    'id' => $row->issueType?->id,
                    'code' => $row->issueType?->code,
                    'name' => $row->issueType?->name,
                ],

                'createdBy' => [
                    'id' => $row->createdBy?->id,
                    'name' => $row->createdBy?->name,
                ],

                'approvedBy' => [
                    'id' => $row->approvedBy?->id,
                    'name' => $row->approvedBy?->name,
                ],

                /*
                |--------------------------------------------------------------------------
                | Old frontend support keys
                |--------------------------------------------------------------------------
                */
                'tVehicleNo' => $row->vehicle?->tVehicleNo,
                'issue_type_info' => [
                    'id' => $row->issueType?->id,
                    'code' => $row->issueType?->code,
                    'name' => $row->issueType?->name,
                ],
            ];
        });

    return response()->json([
        'success' => true,
        'data' => $rows,
    ]);
}

public function getValidMaintenanceRequests(Request $request)
{
    $rows = TVehicleMaintenanceRequest::query()
        ->with([
            'vehicle:id,tVehicleNo',
            'employee:id,employeeId,employeeName',
            'workshop:id,workshop_name',
            // 'issueType:id,code,name', // issue_type now jsonb array, so remove
            'createdBy:id,name',
            'approvedBy:id,name',
        ])
        ->where('status', 'valid')
        ->latest('id')
        ->get()
        ->map(function ($row) {

            /*
            |--------------------------------------------------------------------------
            | Issue Types
            |--------------------------------------------------------------------------
            */
            $issueTypeIds = collect($row->issue_type ?? [])
                ->map(fn ($id) => (int) $id)
                ->filter()
                ->values();

            $issueTypes = IssueType::whereIn('id', $issueTypeIds)
                ->get(['id', 'code', 'name']);

            /*
            |--------------------------------------------------------------------------
            | Requested Parts + Product Child Category
            |--------------------------------------------------------------------------
            */
            $requestedParts = collect($row->requested_parts ?? []);

            $partIds = $requestedParts
                ->pluck('partId')
                ->map(fn ($id) => (int) $id)
                ->filter()
                ->unique()
                ->values();

            $products = Product::query()
                ->leftJoin('child_categories as cc', 'cc.id', '=', 'products.childCategoryId')
                ->whereIn('products.id', $partIds)
                ->get([
                    'products.id',
                    'products.productName',
                    'products.childCategoryId',
                    'cc.childCategoryName',
                ])
                ->keyBy('id');

            $requestedPartsWithChild = $requestedParts
                ->map(function ($part) use ($products) {
                    $partId = (int) ($part['partId'] ?? 0);
                    $product = $products->get($partId);

                    $part['productName'] = $product->productName ?? ($part['name'] ?? null);
                    $part['childCategoryId'] = $product->childCategoryId ?? null;
                    $part['childCategoryName'] = $product->childCategoryName ?? null;

                    return $part;
                })
                ->values();

            $productType = $products
                ->filter(fn ($p) => $p->childCategoryId)
                ->map(fn ($p) => [
                    'id' => $p->childCategoryId,
                    'name' => $p->childCategoryName,
                ])
                ->unique('id')
                ->values();

            return [
                /*
                |--------------------------------------------------------------------------
                | Main table all columns
                |--------------------------------------------------------------------------
                */
                'id' => $row->id,
                'vehicle_id' => $row->vehicle_id,
                'driver_id' => $row->driver_id,
                'workshop_id' => $row->workshop_id,
                'request_date' => $row->request_date?->format('Y-m-d'),
                'issue_type' => $issueTypeIds,
                'description' => $row->description,
                'priority' => $row->priority,
                'status' => $row->status,

                // status er niche computed productType
                'productType' => $productType,

                // requested_parts into childCategory name add
                'requested_parts' => $requestedPartsWithChild,

                'estimated_cost' => $row->estimated_cost,
                'approval_note' => $row->approval_note,
                'maintenanceOdometer' => $row->maintenanceOdometer,
                'cr_by' => $row->cr_by,
                'app_by' => $row->app_by,
                'created_at' => $row->created_at?->format('Y-m-d H:i:s'),
                'updated_at' => $row->updated_at?->format('Y-m-d H:i:s'),
                'deleted_at' => $row->deleted_at?->format('Y-m-d H:i:s'),

                /*
                |--------------------------------------------------------------------------
                | Extra relation data
                |--------------------------------------------------------------------------
                */
                'vehicle' => [
                    'id' => $row->vehicle?->id,
                    'tVehicleNo' => $row->vehicle?->tVehicleNo,
                ],

                'employee' => [
                    'id' => $row->employee?->id,
                    'employeeId' => $row->employee?->employeeId,
                    'employeeName' => $row->employee?->employeeName,
                ],

                'workshop' => [
                    'id' => $row->workshop?->id,
                    'workshop_name' => $row->workshop?->workshop_name,
                ],

                // issueType key same, but now array
                'issueType' => $issueTypes,

                'issueTypeName' => $issueTypes->pluck('name')->implode(', '),

                'createdBy' => [
                    'id' => $row->createdBy?->id,
                    'name' => $row->createdBy?->name,
                ],

                'approvedBy' => [
                    'id' => $row->approvedBy?->id,
                    'name' => $row->approvedBy?->name,
                ],

                /*
                |--------------------------------------------------------------------------
                | Old frontend support keys
                |--------------------------------------------------------------------------
                */
                'tVehicleNo' => $row->vehicle?->tVehicleNo,

                'issue_type_info' => $issueTypes,
            ];
        });

    return response()->json([
        'success' => true,
        'data' => $rows,
    ]);
}

//issue_type

private function normalizeIssueTypeIds($value): array
{
    if ($value === null || $value === '') {
        return [];
    }

    if (is_string($value)) {
        $decoded = json_decode($value, true);

        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            $value = $decoded;
        } elseif (str_contains($value, ',')) {
            $value = explode(',', $value);
        } else {
            $value = [$value];
        }
    }

    if (!is_array($value)) {
        $value = [$value];
    }

    return collect($value)
        ->map(function ($item) {
            if (is_array($item)) {
                return $item['value'] ?? $item['id'] ?? null;
            }

            if (is_object($item)) {
                return $item->value ?? $item->id ?? null;
            }

            return $item;
        })
        ->filter(fn ($v) => $v !== null && $v !== '' && strtolower((string) $v) !== 'all')
        ->map(fn ($v) => (int) $v)
        ->filter(fn ($v) => $v > 0)
        ->unique()
        ->values()
        ->all();
}

private function normalizeRequestedParts($value): array
{
    if ($value === null || $value === '') {
        return [];
    }

    if (is_string($value)) {
        $decoded = json_decode($value, true);
        return is_array($decoded) ? $decoded : [];
    }

    return is_array($value) ? $value : [];
}

}
