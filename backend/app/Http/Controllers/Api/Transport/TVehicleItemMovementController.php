<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TVehicleItemMovementDetailResource;
use App\Http\Resources\Transport\TVehicleItemMovementResource;
use App\Models\InventorySerial;
use App\Models\TVehicleItemMovement;
use App\Models\TVehicleItemMovementDetail;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Resources\Transport\TVehicleItemMovementLastTenResource;
use App\Models\IssueType;

class TVehicleItemMovementController extends Controller
{

    private function makeProductTypeFromDetails(array $details): array
    {
        return collect($details)
            ->map(function ($detail) {
                return $detail['childCategoryId']
                    ?? $detail['child_category_id']
                    ?? $detail['childCategory']['id']
                    ?? null;
            })
            ->filter(function ($id) {
                return $id !== null
                    && $id !== ''
                    && $id !== 'null'
                    && $id !== 'undefined'
                    && is_numeric($id)
                    && (int) $id > 0;
            })
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values()
            ->all();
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

        $q = TVehicleItemMovement::query();

        if ($r->trx_code) $q->where('trx_code', $r->trx_code);
        if ($r->trx_type) $q->where('trx_type', $r->trx_type);
        if ($r->filled('sector_id')) {
            $sectorIds = $makeIds($r->sector_id);

            if (!empty($sectorIds)) {
                $q->whereIn('sector_id', $sectorIds);
            }
        }

        if ($r->filled('from_vehicle_id')) {
            $fromVehicleIds = $makeIds($r->from_vehicle_id);

            if (!empty($fromVehicleIds)) {
                $q->whereIn('from_vehicle_id', $fromVehicleIds);
            }
        }

        if ($r->filled('to_vehicle_id')) {
            $toVehicleIds = $makeIds($r->to_vehicle_id);

            if (!empty($toVehicleIds)) {
                $q->whereIn('to_vehicle_id', $toVehicleIds);
            }
        }
        if ($r->maintenance_job_id) $q->where('maintenance_job_id', $r->maintenance_job_id);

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

        if ($start_date && $end_date) {
            $q->whereBetween('trx_date', [$start_date, $end_date]);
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

        //Total Qty & Total Cost

        $movementIds = (clone $q)->pluck('id')->toArray();

        $totalSummary = null;

        if (!empty($movementIds)) {
            $totalSummary = DB::table('t_vehicle_item_movement_details')
                ->whereIn('movement_id', $movementIds)
                ->selectRaw('
                    COALESCE(SUM(qty), 0) as total_qty,
                    COALESCE(SUM(total_cost), 0) as total_cost
                ')
                ->first();
        }


        if ($r->status) {
            $q->where('status', $r->status);
        }

        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        // return TVehicleItemMovementResource::collection($rows);
        return TVehicleItemMovementResource::collection($rows)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
                'totalQty'    => (float) ($totalSummary->total_qty ?? 0),
                'totalCost'   => (float) ($totalSummary->total_cost ?? 0),
            ],
        ]);
    }

   //  STORE
    public function store(Request $request)
    {
        $request->validate([
            'details' => 'required|array',
            'details.*.batch_no' => 'nullable',
            'details.*.batch_no.*' => 'string',
        ]);

        DB::beginTransaction();
        try {
            $productType = $this->makeProductTypeFromDetails($request->input('details', []));

            $movement = TVehicleItemMovement::create([
                'company_id' => $request->company_id,
                'module' => $request->module ?? 'maintenance',
                'trx_code' => $this->generateTrxCode($request->trx_date),
                'trx_type' => $request->trx_type,
                'trx_date' => $request->trx_date,
                'sector_id' => $request->sector_id,
                'from_vehicle_id' => $request->from_vehicle_id,
                'to_vehicle_id' => $request->to_vehicle_id,
                'maintenance_job_id' => $request->maintenance_job_id,
               // 'issue_type'             => $request->issue_type,
               'issue_type' => $this->normalizeIssueTypeIds(
                $request->input('issue_type', $request->input('issueType', $request->input('issueTypes', [])))
                ),
                'mechanic_id'            => $request->mechanic_id,
                'return_type'               => $request->return_type,
                'productType'            => $productType,
                'note' => $request->note,
                'status' => 'pending',
                'app_by' => null,
            ]);

            foreach ($request->details as $detail) {

                TVehicleItemMovementDetail::create([
                    'movement_id' => $movement->id,
                    'product_id' => $detail['product_id'],
                    'part_type' => $detail['part_type'],
                    'qty' => $detail['qty'],
                    'rQty' => $detail['rQty'],
                    'unit_cost' => $detail['unit_cost'],
                    'total_cost' => $detail['total_cost'],
                    'batch_no' => $detail['batch_no'] ?? [],
                    // 'serial_id' => $detail['serial_id'] ?? null,
                    'maintenance_part_id' => $detail['maintenance_part_id'] ?? null,
                    'remarks' => $detail['remarks'] ?? null,
                    'subCategoryId' => $detail['subCategoryId'] ?? null,
                    'childCategoryId'    => $detail['childCategoryId'] ?? null,
                ]);

                // SERIAL ISSUE LOGIC
                if (!empty($detail['serial_no'])) {

                    InventorySerial::where('product_id', $detail['product_id'])
                        ->whereIn('serial_no', $detail['serial_no'])
                        ->where('status', 'in_stock')
                        ->update([
                            'issued_vehicle_id' => $movement->to_vehicle_id,
                            'status' => 'issued',
                            'activation_date' => $movement->trx_date,
                            'updated_at' => now(),
                        ]);
                }
            }

            DB::commit();

            $movement = TVehicleItemMovement::with('details')->findOrFail($movement->id);

            return response()->json([
                'status' => 'success',
                'message' => 'Vehicle Item Movement created successfully.',
                'data' => new TVehicleItemMovementResource($movement),
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating Vehicle Item Movement.', 500);
        }
    }

    public function show($id)
    {
        $row = TVehicleItemMovement::findOrFail($id);
        return new TVehicleItemMovementResource($row);
    }


    //  UPDATE

    public function update(Request $request, $id)
    {
        // movement with details
        $movement = TVehicleItemMovement::with('details')->find($id);

        if (!$movement) {
            return response()->json([
                'status' => 'error',
                'message' => 'Vehicle Item Movement not found.'
            ], 404);
        }

        //  Status lock
        //  if (in_array($movement->status, ['approved', 'cancelled'])) {
        //     return response()->json([
        //         'status' => 'error',
        //         'message' => 'Cannot update a approved or cancelled Item Movements.'
        //     ], 403);
        // }

        DB::beginTransaction();
        try {

            /* UPDATE MOVEMENT */
            $productType = $this->makeProductTypeFromDetails($request->input('details', []));

            $movement->update([
                'company_id'         => $request->company_id,
                'module'             => $request->module,
                'trx_type'           => $request->trx_type,
                'trx_date'           => $request->trx_date,
                'sector_id'          => $request->sector_id,
                'from_vehicle_id'    => $request->from_vehicle_id,
                'to_vehicle_id'      => $request->to_vehicle_id,
                'maintenance_job_id' => $request->maintenance_job_id,
                // 'issue_type'         => $request->issue_type,
                'issue_type' => $this->normalizeIssueTypeIds(
                    $request->input('issue_type', $request->input('issueType', $request->input('issueTypes', $movement->issue_type)))
                ),
                'mechanic_id'        => $request->mechanic_id,
                'return_type'        => $request->return_type,
                'productType'        => $productType,
                'note'               => $request->note,
            ]);

            /* DELETE OLD DETAILS */
            TVehicleItemMovementDetail::where('movement_id', $movement->id)->delete();

            /* CREATE NEW DETAILS */
            foreach ($request->details as $detail) {

                TVehicleItemMovementDetail::create([
                    'movement_id'          => $movement->id,
                    'product_id'           => $detail['product_id'],
                    'part_type'            => $detail['part_type'],
                    'qty'                  => $detail['qty'],
                    'rQty'                  => $detail['rQty'],
                    'unit_cost'            => $detail['unit_cost'],
                    'total_cost'           => $detail['total_cost'],
                    'batch_no'             => $detail['batch_no'] ?? [],
                    // 'serial_id'            => $detail['serial_id'] ?? null,
                    'maintenance_part_id'  => $detail['maintenance_part_id'] ?? null,
                    'remarks'              => $detail['remarks'] ?? null,
                    'subCategoryId'      => $detail['subCategoryId'] ?? null,
                    'childCategoryId'    => $detail['childCategoryId'] ?? null,
                ]);
            }

            /* RELOAD DETAILS */
            $movement->load('details');

            /* ATTACH SERIALS FROM inventory_serials */
            $detailsWithSerials = $movement->details->map(function ($row) use ($movement) {

                $serials = InventorySerial::where('issued_vehicle_id', $movement->to_vehicle_id)
                    ->where('product_id', $row->product_id)
                    ->where('status', 'issued')
                    ->orderBy('serial_no')
                    ->pluck('serial_no')
                    ->values();

                return [
                    'id'                  => $row->id,
                    'product_id'          => $row->product_id,
                    'part_type'            => $row->part_type,
                    'qty'                 => $row->qty,
                    'rQty'                => $row->rQty,
                    'unit_cost'           => $row->unit_cost,
                    'total_cost'          => $row->total_cost,
                    'batch_no'            => $row->batch_no,
                    'serial_no'           => $serials,
                    'maintenance_part_id' => $row->maintenance_part_id,
                    'remarks'             => $row->remarks,
                    'subCategoryId'       => $row->subCategoryId,
                    'childCategoryId'     => $row->childCategoryId,
                ];
            });

            DB::commit();

            /* RESPONSE */
            return response()->json([
                'status'  => 'success',
                'message' => 'Vehicle Item Movement updated successfully.',
                'data'    => [
                    'movement' => $movement,
                    'products'  => $detailsWithSerials
                ]
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Vehicle Item Movement update failed.', 500);
        }
    }

    //  DELETE
    public function destroy($id)
    {
        $movement = TVehicleItemMovement::find($id);
        if (!$movement) {
            return response()->json(['message' => 'Movement not found'], 404);
        }

        $movement->delete();
        return response()->json([
            'message' => 'Movement deleted successfully',
        ],200);
    }

    //  STATUS
    public function updateStatus(Request $request, $id)
    {
        $movement = TVehicleItemMovement::findOrFail($id);

        $v = Validator::make($request->all(), [
            'status' => 'required|in:approved,pending,cancelled',
        ]);

        if ($v->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation error',
                'errors' => $v->errors(),
            ], 422);
        }

        $status = $v->validated()['status'];

        $movement->status = $status;
        $movement->app_by = ($status === 'approved') ? auth()->id() : null;
        $movement->save();

        return response()->json([
            'status' => true,
            'message' => 'Status updated',
            'data' => new TVehicleItemMovementResource($movement),
        ]);
    }

    //  trx_code auto generator
    private function generateTrxCode(string $trxDate): string
    {
        $ymd = date('ymd', strtotime($trxDate));
        $prefix = "VML-{$ymd}-";

        $last = DB::table('t_vehicle_item_movements')
            ->where('trx_code', 'like', $prefix . '%')
            ->orderBy('trx_code', 'desc')
            ->lockForUpdate()
            ->first();

        $next = 1;
        if ($last && !empty($last->trx_code)) {
            $parts = explode('-', $last->trx_code);
            $next = ((int) end($parts)) + 1;
        }

        return $prefix . str_pad((string)$next, 6, '0', STR_PAD_LEFT);
    }

    //
    public function lastTenHistory(Request $request)
{
    $v = Validator::make($request->all(), [
        'vehicle_id' => 'nullable|integer|exists:t_vehicles,id',
        'product_id' => 'nullable|integer|exists:products,id',
    ]);

    if ($v->fails()) {
        return response()->json([
            'status'  => false,
            'message' => 'Validation error',
            'errors'  => $v->errors(),
        ], 422);
    }

    $vehicleId = $request->vehicle_id;
    $productId = $request->product_id;

    if (!$vehicleId && !$productId) {
        return response()->json([
            'status'  => false,
            'message' => 'vehicle_id or product_id at least one is required.',
        ], 422);
    }

    $q = TVehicleItemMovementDetail::query()
        ->with([
            'product:id,productName,shortName',
            'movement:id,trx_code,trx_type,trx_date,from_vehicle_id,to_vehicle_id,status',
            'movement.fromVehicle:id,tVehicleNo',
            'movement.toVehicle:id,tVehicleNo',
        ])
        ->whereHas('movement', function ($mq) use ($vehicleId) {
            $mq->where('status', 'approved');
            if ($vehicleId) {
                $mq->where(function ($qq) use ($vehicleId) {
                    $qq->where('from_vehicle_id', $vehicleId)
                       ->orWhere('to_vehicle_id', $vehicleId);
                });
            }
        });

    if ($productId) {
        $q->where('product_id', $productId);
    }

    $rows = $q->select([
            'id',
            'movement_id',
            'product_id',
            'qty',
            'unit_cost',
            'total_cost',
            'batch_no',
            'remarks',
            'created_at',
        ])
        ->orderByDesc('id')
        ->limit(10)
        ->get();

    return response()->json([
        'status'  => true,
        'message' => 'Last 10 vehicle item movement history',
        'data'    => TVehicleItemMovementLastTenResource::collection($rows),
    ], 200);
}


//issue_type related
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
        ->map(fn ($item) => is_array($item) ? ($item['value'] ?? $item['id'] ?? null) : $item)
        ->filter(fn ($v) => $v !== null && $v !== '')
        ->map(fn ($v) => (int) $v)
        ->filter()
        ->unique()
        ->values()
        ->all();
}

private function getIssueTypes($value)
{
    $ids = $this->normalizeIssueTypeIds($value);

    return empty($ids)
        ? collect()
        : IssueType::whereIn('id', $ids)->get(['id', 'code', 'name']);
}

}