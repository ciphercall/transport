<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TStoreRequestResource;
use App\Models\TStoreRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\Transport\TStoreRequestProductHistoryResource;
use App\Models\TStoreRequestDetail;
class TStoreRequestController extends Controller
{

    public function index000(Request $r)
    {
        $start_date = $r->start_date ?? now()->subYear()->format('Y-m-d');
        $end_date = $r->end_date ?? now()->format('Y-m-d');

        $q = TStoreRequest::query();

        if ($r->company_id) $q->where('company_id', $r->company_id);
        if ($r->sector_id) $q->where('sector_id', $r->sector_id);
        if ($r->vehicle_id) $q->where('vehicle_id', $r->vehicle_id);
        if ($r->maintenance_job_id) $q->where('maintenance_job_id', $r->maintenance_job_id);
        if ($r->request_type) $q->where('request_type', $r->request_type);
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

        if ($r->status) $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        // return TStoreRequestResource::collection($rows);
        return TStoreRequestResource::collection($rows)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
            ],
        ]);
    }

    public function index(Request $r)
    {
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

        $q = TStoreRequest::query();

        if ($r->company_id) $q->where('company_id', $r->company_id);
        if ($r->filled('sector_id')) {
            $sectorIds = $makeIds($r->sector_id);

            if (!empty($sectorIds)) {
                $q->whereIn('sector_id', $sectorIds);
            }
        }
        if ($r->filled('vehicle_id')) {
            $vehicleIds = $makeIds($r->vehicle_id);

            if (!empty($vehicleIds)) {
                $q->whereIn('vehicle_id', $vehicleIds);
            }
        }
        if ($r->maintenance_job_id) $q->where('maintenance_job_id', $r->maintenance_job_id);
        if ($r->request_type) $q->where('request_type', $r->request_type);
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


    // All Total Calculation

        $requestIds = (clone $q)->pluck('id')->toArray();

        $detailsSummary = null;

        if (!empty($requestIds)) {
            $detailsSummary = DB::table('t_store_request_details')
                ->whereIn('store_request_id', $requestIds)
                ->selectRaw('
                    COALESCE(SUM(requested_qty), 0) as total_requested_qty,
                    COALESCE(SUM(approved_qty), 0) as total_approved_qty,
                    COALESCE(SUM(issued_qty), 0) as total_issued_qty,
                    COALESCE(SUM(received_qty), 0) as total_received_qty,
                    COALESCE(SUM(pending_qty), 0) as total_pending_qty,
                    COALESCE(SUM(reserved_qty), 0) as total_reserved_qty
                ')
                ->first();
        }

        $totalEstimatedValue = (clone $q)
            ->selectRaw('COALESCE(SUM(estimated_value), 0) as total_estimated_value')
            ->value('total_estimated_value');

        if ($r->status) {
            $q->where('status', $r->status);
        }

        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        // return TStoreRequestResource::collection($rows);
        return TStoreRequestResource::collection($rows)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
                'totalRequestedQty'  => (float) ($detailsSummary->total_requested_qty ?? 0),
                'totalApprovedQty'   => (float) ($detailsSummary->total_approved_qty ?? 0),
                'totalIssuedQty'     => (float) ($detailsSummary->total_issued_qty ?? 0),
                'totalReceivedQty'   => (float) ($detailsSummary->total_received_qty ?? 0),
                'totalPendingQty'    => (float) ($detailsSummary->total_pending_qty ?? 0),
                'totalReservedQty'   => (float) ($detailsSummary->total_reserved_qty ?? 0),
                'totalEstimatedValue'=> (float) ($totalEstimatedValue ?? 0),
            ],
        ]);
    }

    public function store(Request $request)
    {
        DB::beginTransaction();
        try {
            $details = $request->details ?? [];

            $row = TStoreRequest::create([
                'req_no' => $request->req_no,
                'company_id' => $request->company_id,
                'sector_id' => $request->sector_id,
                'department_id' => $request->department_id,
                'vehicle_id' => $request->vehicle_id,
                'maintenance_job_id' => $request->maintenance_job_id,
                'source_warehouse_id' => $request->source_warehouse_id,
                'destination_warehouse_id' => $request->destination_warehouse_id,
                'request_date' => $request->request_date,
                'needed_by_date' => $request->needed_by_date,
                'destination_type' => $request->destination_type,
                'request_type' => $request->request_type,
                'priority' => $request->priority,
                'purpose' => $request->purpose,
                'remarks' => $request->remarks,
                'requested_by' => auth()->id(),
                'total_items' => $request->total_items ?? count($details),
                'total_requested_qty' => $request->total_requested_qty ?? collect($details)->sum('requested_qty'),
                'estimated_value' => $request->estimated_value ?? collect($details)->sum(function ($d) {
                    return ((float) ($d['requested_qty'] ?? 0)) * ((float) ($d['estimated_unit_cost'] ?? 0));
                }),
                'rejection_reason' => $request->rejection_reason,
                'status' => $request->status ?? 'draft',
            ]);

            if (!empty($details) && is_array($details)) {
                $insertRows = [];

                foreach ($details as $d) {
                    $insertRows[] = [
                        'store_request_id' => $row->id,
                        'product_id' => $d['product_id'] ?? null,
                        'unit_id' => $d['unit_id'] ?? null,
                        'request_for_type' => $d['request_for_type'] ?? null,
                        'vehicle_id' => $d['vehicle_id'] ?? null,
                        'maintenance_job_id' => $d['maintenance_job_id'] ?? null,
                        'requested_qty' => $d['requested_qty'] ?? 0,
                        'approved_qty' => $d['approved_qty'] ?? 0,
                        'issued_qty' => $d['issued_qty'] ?? 0,
                        'received_qty' => $d['received_qty'] ?? 0,
                        'pending_qty' => $d['pending_qty'] ?? 0,
                        'reserved_qty' => $d['reserved_qty'] ?? 0,
                        'stock_on_hand_at_request' => $d['stock_on_hand_at_request'] ?? 0,
                        'estimated_unit_cost' => $d['estimated_unit_cost'] ?? 0,
                        'is_serial_required' => $d['is_serial_required'] ?? false,
                        'is_batch_required' => $d['is_batch_required'] ?? false,
                        'reason_note' => $d['reason_note'] ?? null,
                        'technical_note' => $d['technical_note'] ?? null,
                        'status' => $d['status'] ?? 'pending',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }

                $row->details()->insert($insertRows);
            }

            DB::commit();

            $row->load('details');

            return response()->json([
                'status' => true,
                'message' => 'Store request created successfully',
                'data' => new TStoreRequestResource($row),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function show($id)
    {
        $row = TStoreRequest::with('details')->findOrFail($id);

        return response()->json([
            'status' => true,
            'message' => 'Store request details',
            'data' => new TStoreRequestResource($row),
        ]);
    }

    public function update(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $row = TStoreRequest::with('details')->findOrFail($id);
            $details = $request->details ?? [];

            $row->update([
                'req_no' => $request->req_no ?? $row->req_no,
                'company_id' => $request->company_id ?? $row->company_id,
                'sector_id' => $request->sector_id ?? $row->sector_id,
                'department_id' => $request->department_id ?? $row->department_id,
                'vehicle_id' => $request->vehicle_id ?? $row->vehicle_id,
                'maintenance_job_id' => $request->maintenance_job_id ?? $row->maintenance_job_id,
                'source_warehouse_id' => $request->source_warehouse_id ?? $row->source_warehouse_id,
                'destination_warehouse_id' => $request->destination_warehouse_id ?? $row->destination_warehouse_id,
                'request_date' => $request->request_date ?? $row->request_date,
                'needed_by_date' => $request->needed_by_date ?? $row->needed_by_date,
                'destination_type' => $request->destination_type ?? $row->destination_type,
                'request_type' => $request->request_type ?? $row->request_type,
                'priority' => $request->priority ?? $row->priority,
                'purpose' => $request->purpose ?? $row->purpose,
                'remarks' => $request->remarks ?? $row->remarks,
                'approved_by' => auth()->id(),
                'total_items' => $request->total_items ?? (empty($details) ? $row->total_items : count($details)),
                'total_requested_qty' => $request->total_requested_qty ?? (empty($details) ? $row->total_requested_qty : collect($details)->sum('requested_qty')),
                'estimated_value' => $request->estimated_value ?? (empty($details) ? $row->estimated_value : collect($details)->sum(function ($d) {
                    return ((float) ($d['requested_qty'] ?? 0)) * ((float) ($d['estimated_unit_cost'] ?? 0));
                })),
                'rejection_reason' => $request->rejection_reason ?? $row->rejection_reason,
                'status' => $request->status ?? $row->status,
            ]);

            if (is_array($details) && count($details) > 0) {
                $row->details()->delete();

                $insertRows = [];
                foreach ($details as $d) {
                    $insertRows[] = [
                        'store_request_id' => $row->id,
                        'product_id' => $d['product_id'] ?? null,
                        'unit_id' => $d['unit_id'] ?? null,
                        'request_for_type' => $d['request_for_type'] ?? null,
                        'vehicle_id' => $d['vehicle_id'] ?? null,
                        'maintenance_job_id' => $d['maintenance_job_id'] ?? null,
                        'requested_qty' => $d['requested_qty'] ?? 0,
                        'approved_qty' => $d['approved_qty'] ?? 0,
                        'issued_qty' => $d['issued_qty'] ?? 0,
                        'received_qty' => $d['received_qty'] ?? 0,
                        'pending_qty' => $d['pending_qty'] ?? 0,
                        'reserved_qty' => $d['reserved_qty'] ?? 0,
                        'stock_on_hand_at_request' => $d['stock_on_hand_at_request'] ?? 0,
                        'estimated_unit_cost' => $d['estimated_unit_cost'] ?? 0,
                        'is_serial_required' => $d['is_serial_required'] ?? false,
                        'is_batch_required' => $d['is_batch_required'] ?? false,
                        'reason_note' => $d['reason_note'] ?? null,
                        'technical_note' => $d['technical_note'] ?? null,
                        'status' => $d['status'] ?? 'pending',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }

                $row->details()->insert($insertRows);
            }

            DB::commit();

            $row->load('details');

            return response()->json([
                'status' => true,
                'message' => 'Store request updated successfully',
                'data' => new TStoreRequestResource($row),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function destroy($id)
    {
        $row = TStoreRequest::find($id);
        if (!$row) {
            return response()->json(['message' => 'Store request not found'], 404);
        }
        $row->delete();
        return response()->json([
            'message' => 'Store request deleted successfully',
        ],200);
    }

    public function statusUpdate00(Request $request, $id)
    {
        $row = TStoreRequest::findOrFail($id);

        $row->status = $request->status ?? $row->status;
        $row->checked_by = $request->checked_by ?? $row->checked_by;
        $row->approved_by = $request->approved_by ?? $row->approved_by;
        $row->store_review_by = $request->store_review_by ?? $row->store_review_by;
        $row->final_approved_by = $request->final_approved_by ?? $row->final_approved_by;
        $row->rejection_reason = $request->rejection_reason ?? $row->rejection_reason;
        $row->save();

        return response()->json([
            'status' => true,
            'message' => 'Store request status updated successfully',
            'data' => new TStoreRequestResource($row->load('details')),
        ]);
    }

    public function statusUpdate(Request $request, $id)
    {
        $row = TStoreRequest::findOrFail($id);
        $row->status = $r->status ?? 'pending';
        $row->checked_by = auth()->user()->id;
        $row->approved_by = auth()->user()->id;
        $row->store_review_by = auth()->user()->id;
        $row->final_approved_by = auth()->user()->id;
        $row->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data' => new TStoreRequestResource($row->load('details')),

        ]);
    }

    //
    public function productHistory(Request $request)
{
    $request->validate([
        'product_id' => 'required|integer|exists:products,id',
        'company_id' => 'nullable|integer',
        'sector_id' => 'nullable|integer',
        'department_id' => 'nullable|integer',
        'vehicle_id' => 'nullable|integer',
        'maintenance_job_id' => 'nullable|integer',
        'status' => 'nullable|string',
        'request_date_from' => 'nullable|date',
        'request_date_to' => 'nullable|date',
        'limit' => 'nullable|integer|min:1|max:200',
    ]);

    $q = TStoreRequestDetail::query()
        ->with([
            'product:id,productName,shortName,sizeOrWeight',
            'unit:id,name',
            'vehicle:id,tVehicleNo',
            'maintenanceJob:id,job_no,job_title',
            'storeRequest:id,req_no,company_id,sector_id,department_id,vehicle_id,maintenance_job_id,request_date,needed_by_date,destination_type,request_type,priority,purpose,remarks,status',
            'storeRequest.company:id,nameEn',
            'storeRequest.sector:id,name',
            'storeRequest.department:id,name',
            'storeRequest.vehicle:id,tVehicleNo',
            'storeRequest.maintenanceJob:id,job_no,job_title',
        ])
        ->where('product_id', $request->product_id);

    if ($request->company_id) {
        $q->whereHas('storeRequest', function ($qq) use ($request) {
            $qq->where('company_id', $request->company_id);
        });
    }

    if ($request->sector_id) {
        $q->whereHas('storeRequest', function ($qq) use ($request) {
            $qq->where('sector_id', $request->sector_id);
        });
    }

    if ($request->department_id) {
        $q->whereHas('storeRequest', function ($qq) use ($request) {
            $qq->where('department_id', $request->department_id);
        });
    }

    if ($request->vehicle_id) {
        $q->where(function ($qq) use ($request) {
            $qq->where('vehicle_id', $request->vehicle_id)
               ->orWhereHas('storeRequest', function ($q2) use ($request) {
                   $q2->where('vehicle_id', $request->vehicle_id);
               });
        });
    }

    if ($request->maintenance_job_id) {
        $q->where(function ($qq) use ($request) {
            $qq->where('maintenance_job_id', $request->maintenance_job_id)
               ->orWhereHas('storeRequest', function ($q2) use ($request) {
                   $q2->where('maintenance_job_id', $request->maintenance_job_id);
               });
        });
    }

    if ($request->status) {
        $q->where(function ($qq) use ($request) {
            $qq->where('status', $request->status)
               ->orWhereHas('storeRequest', function ($q2) use ($request) {
                   $q2->where('status', $request->status);
               });
        });
    }

    if ($request->request_date_from) {
        $q->whereHas('storeRequest', function ($qq) use ($request) {
            $qq->whereDate('request_date', '>=', $request->request_date_from);
        });
    }

    if ($request->request_date_to) {
        $q->whereHas('storeRequest', function ($qq) use ($request) {
            $qq->whereDate('request_date', '<=', $request->request_date_to);
        });
    }

    if ($request->filled('search')) {
        $s = trim($request->search);

        $q->where(function ($qq) use ($s) {
            $qq->whereHas('product', function ($q1) use ($s) {
                    $q1->where('productName', 'like', "%{$s}%")
                       ->orWhere('shortName', 'like', "%{$s}%");
                })
                ->orWhereHas('storeRequest', function ($q2) use ($s) {
                    $q2->where('req_no', 'like', "%{$s}%")
                       ->orWhere('purpose', 'like', "%{$s}%")
                       ->orWhere('remarks', 'like', "%{$s}%");
                })
                ->orWhere('reason_note', 'like', "%{$s}%")
                ->orWhere('technical_note', 'like', "%{$s}%");
        });
    }

    $limit = (int) ($request->limit ?? 20);

    $rows = $q->orderByDesc(
            TStoreRequest::select('request_date')
                ->whereColumn('t_store_requests.id', 't_store_request_details.store_request_id')
                ->limit(1)
        )
        ->orderByDesc('id')
        ->paginate($limit);

    return response()->json([
        'status' => true,
        'message' => 'Product history fetched successfully',
        'data' => TStoreRequestProductHistoryResource::collection($rows),
        'meta' => [
            'current_page' => $rows->currentPage(),
            'per_page' => $rows->perPage(),
            'total' => $rows->total(),
            'last_page' => $rows->lastPage(),
        ],
    ]);
}

}