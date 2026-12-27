<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Models\TVehicleMaintenanceJob;
use App\Http\Resources\Transport\TVehicleMaintenanceJobResource;
use App\Models\InventorySerial;
use App\Models\TVehicleMaintenancePart;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\TVehicleMaintenanceRequest;
use App\Services\Transport\VehicleMaintenanceStockService;
use Illuminate\Support\Facades\Validator;
use App\Http\Resources\Transport\TVehicleMaintenancePartLastTenResource;
use App\Models\TVehicle;
use App\Services\Transport\VehicleLedgerSyncService;
use Illuminate\Validation\ValidationException;
use App\Models\FeedStock;
use App\Models\Product;
use App\Models\IssueType;
use Illuminate\Support\Facades\Http;
class TVehicleMaintenanceJobController extends Controller
{
    private function syncMaintenanceJobPartsCost($jobId): void
{
    $partsTotal = TVehicleMaintenancePart::query()
        ->where('maintenance_job_id', $jobId)
        ->whereNull('deleted_at')
        ->sum(DB::raw('quantity * unit_price'));

    TVehicleMaintenanceJob::where('id', $jobId)->update([
        'parts_cost' => $partsTotal ?? 0,
    ]);
}

    private function makeProductTypeFromDetails(array $details): array
    {
        return collect($details)
            ->pluck('childCategoryId')
            ->filter(fn ($id) => $id !== null && $id !== '' && (int) $id > 0)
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
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => $id > 0)
            ->unique()
            ->values()
            ->all();
    };


        $q = TVehicleMaintenanceJob::query();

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
        if ($r->maintenance_request_id) $q->where('maintenance_request_id', $r->maintenance_request_id);
        if ($r->workshop_id) $q->where('workshop_id', $r->workshop_id);
        if ($r->filled('mechanic_id')) {
            $mechanicIds = $makeIds($r->mechanic_id);

            if (!empty($mechanicIds)) {
                $q->whereIn('mechanic_id', $mechanicIds);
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
        | Product Type Search - Single + Multi
        |--------------------------------------------------------------------------
        */
        $productTypeIds = $makeIds(
            $r->input(
                'productType',
                $r->input(
                    'product_type',
                    $r->input('productTypes')
                )
            )
        );
        if (!empty($productTypeIds)) {
            $q->where(function ($query) use ($productTypeIds) {
                foreach ($productTypeIds as $productTypeId) {

                    $query->orWhereJsonContains(
                        'productType',
                        $productTypeId
                    );

                    $query->orWhereJsonContains(
                        'productType',
                        (string) $productTypeId
                    );
                }
            });
        }

        //part_id
        // if ($r->product_id) {
        //     $q->whereHas('details', function ($dq) use ($r) {
        //         $dq->where('part_id', $r->product_id);
        //     });
        // }


      // product_id single + multi search
        $productIds = $makeIds($r->input('product_id'));

        if (!empty($productIds)) {
            $q->whereHas('details', function ($dq) use ($productIds) {
                $dq->whereIn('part_id', $productIds);
            });
        }

        if ($start_date && $end_date) {
            $q->whereBetween('job_date', [$start_date, $end_date]);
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


    //Total Quantity & Total Price
    $jobIdsForTotal = (clone $q)->pluck('id')->toArray();

    $totalPartsQuery = TVehicleMaintenancePart::query()
        ->whereIn('maintenance_job_id', $jobIdsForTotal);

    // if ($r->product_id) {
    //     $totalPartsQuery->where('part_id', $r->product_id);
    // }

    if (!empty($productIds)) {
        $totalPartsQuery->whereIn('part_id', $productIds);
    }

    $totalPartsSummary = $totalPartsQuery
        ->selectRaw('
            COALESCE(SUM(quantity), 0) as total_quantity,
            COALESCE(SUM(total_price), 0) as total_price
        ')
        ->first();

        if ($r->status) {
            $q->where('status', $r->status);
        }

        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        // return TVehicleMaintenanceJobResource::collection($rows);
        return TVehicleMaintenanceJobResource::collection($rows)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
                'totalQuantity' => (float) ($totalPartsSummary->total_quantity ?? 0),
                'totalPrice'    => (float) ($totalPartsSummary->total_price ?? 0),
            ],
        ]);
    }

public function store000(Request $request)
{
    $request->validate([
        'sector_id' => 'required|integer',
        'isAuthorBy' => 'nullable|boolean',

        'details' => 'required|array|min:1',

        'details.*.part_id' => 'required|integer',
        'details.*.part_name' => 'nullable|string',
        'details.*.part_type' => 'nullable|string',
        'details.*.unit' => 'nullable|string',
        'details.*.quantity' => 'required|numeric|min:0.0001',

        'details.*.batch_no' => 'nullable',
        'details.*.batch_no.*' => 'string',

        'details.*.serial_no' => 'nullable|array',
        'details.*.serial_no.*' => 'string',

        'details.*.subCategoryId' => 'nullable|integer',
        'details.*.childCategoryId' => 'nullable|integer',
        'details.*.isAuthorBy' => 'nullable|boolean',

        //
        'details.*.serialList' => 'nullable|array',
        'details.*.serialList.*.id' => 'nullable|integer',
        'details.*.serialList.*.serial_no' => 'nullable|string',
        'details.*.serialList.*.batch_id' => 'nullable|string',
        'details.*.serialList.*.maintenanceMode' => 'nullable|boolean',
    ]);

    DB::beginTransaction();

    try {
        $sectorId  = (int) $request->sector_id;
        $vehicleId = (int) $request->vehicle_id;

        $isAuthorBy = filter_var($request->input('isAuthorBy', false), FILTER_VALIDATE_BOOLEAN);

        /*
        |--------------------------------------------------------------------------
        | Product wise request quantity group
        |--------------------------------------------------------------------------
        */
        $requestQtyByProduct = [];

        foreach ($request->details as $detail) {
            $productId = (int) $detail['part_id'];
            $qty       = (float) $detail['quantity'];

            if (!isset($requestQtyByProduct[$productId])) {
                $requestQtyByProduct[$productId] = 0;
            }

            $requestQtyByProduct[$productId] += $qty;
        }

        /*
        |--------------------------------------------------------------------------
        | Stock validation
        |--------------------------------------------------------------------------
        */
        $productIds = array_keys($requestQtyByProduct);
        sort($productIds);

        foreach ($productIds as $productId) {
            $latestStock = FeedStock::where('productId', $productId)
                ->where('sectorId', $sectorId)
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            if (!$latestStock) {
                throw ValidationException::withMessages([
                    'stock' => "No stock found for product ID {$productId} in this sector.",
                ]);
            }

            $stockQty = (float) ($latestStock->closing ?? 0);

            $openPendingQty = (float) TVehicleMaintenancePart::query()
                ->join('t_vehicle_maintenance_jobs as j', 'j.id', '=', 't_vehicle_maintenance_parts.maintenance_job_id')
                ->where('t_vehicle_maintenance_parts.part_id', $productId)
                ->where('j.sector_id', $sectorId)
                ->where('j.status', 'open')
                ->sum('t_vehicle_maintenance_parts.quantity');

            $availableQty = $stockQty - $openPendingQty;

            if ($availableQty < 0) {
                $availableQty = 0;
            }

            $requestQty = (float) $requestQtyByProduct[$productId];

            if ($requestQty > $availableQty) {
                throw ValidationException::withMessages([
                    'stock' => "Insufficient stock for product ID {$productId}. Stock: {$stockQty}, Open pending: {$openPendingQty}, Available: {$availableQty}, Requested: {$requestQty}.",
                ]);
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Prepare serials
        |--------------------------------------------------------------------------
        */
        $preparedDetails = $this->prepareDetailsForSave(
            $request->input('details', []),
            $sectorId
        );

        /*
        |--------------------------------------------------------------------------
        | Create maintenance job
        |--------------------------------------------------------------------------
        */
        $productType = $this->makeProductTypeFromDetails($request->input('details', []));

        $mJob = TVehicleMaintenanceJob::create([
            'maintenance_request_id' => $request->maintenance_request_id,
            'workshop_id'            => $request->workshop_id,
            'vehicle_id'             => $request->vehicle_id,
            'sector_id'              => $request->sector_id,
            'job_date'               => $request->job_date,
            'job_no'                 => $request->job_no,
            'job_title'              => $request->job_title,
            'job_description'        => $request->job_description,
            'labor_cost'             => $request->labor_cost,
            'parts_cost'             => $request->parts_cost,
            'other_cost'             => $request->other_cost,
            'discount'               => $request->discount,
            'tax'                    => $request->tax,
            'grand_total'            => $request->grand_total,
            'issue_type'             => $request->issue_type,
            'mechanic_id'            => $request->mechanic_id,
            'performed_by'           => $request->performed_by,
            'job_type'               => $request->job_type,
            'productType'            => $productType,
            'cr_by'                  => auth()->id(),
            'app_by'                 => null,
            'status'                 => 'open',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Create maintenance parts and reserve serials
        |--------------------------------------------------------------------------
        */
        foreach ($preparedDetails as $detail) {
            TVehicleMaintenancePart::create([
                'maintenance_job_id' => $mJob->id,
                'part_id'            => $detail['part_id'],
                'part_name'          => $detail['part_name'] ?? null,
                'part_type'          => $detail['part_type'] ?? null,
                'unit'               => $detail['unit'] ?? null,
                'quantity'           => $detail['quantity'],
                'batch_no'           => $detail['batch_no'] ?? [],
                'unit_price'         => $detail['unit_price'] ?? 0,
                'total_price'        => $detail['total_price'] ?? 0,
                'source'             => $detail['source'] ?? null,
                'is_warranty'        => $detail['is_warranty'] ?? false,
                'isAuthorBy'         => $detail['isAuthorBy'] ?? false,
                'remarks'            => $detail['remarks'] ?? null,
                'subCategoryId'      => $detail['subCategoryId'] ?? null,
                'childCategoryId'    => $detail['childCategoryId'] ?? null,
            ]);

            $this->reserveSerialsForDetail(
                $detail,
                $sectorId,
                $vehicleId
            );
        }

        DB::commit();

        return response()->json([
            'status'  => 'success',
            'message' => 'Maintenance Job created successfully.',
            'data'    => new TVehicleMaintenanceJobResource($mJob->fresh('details')),
        ], 201);

    } catch (ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'status'  => 'error',
            'message' => 'Stock validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating the Maintenance Job.', 500);
    }
}

public function store001(Request $request)
{
    $request->validate([
        'sector_id' => 'required|integer',
        'isAuthorBy' => 'nullable|boolean',

        'details' => 'required|array|min:1',

        'details.*.part_id' => 'required|integer',
        'details.*.part_name' => 'nullable|string',
        'details.*.part_type' => 'nullable|string',
        'details.*.unit' => 'nullable|string',
        'details.*.quantity' => 'required|numeric|min:0.0001',

        'details.*.batch_no' => 'nullable',
        'details.*.batch_no.*' => 'string',

        'details.*.serial_no' => 'nullable|array',
        'details.*.serial_no.*' => 'string',

        'details.*.subCategoryId' => 'nullable|integer',
        'details.*.childCategoryId' => 'nullable|integer',
        'details.*.isAuthorBy' => 'nullable|boolean',

        //
        'details.*.serialList' => 'nullable|array',
        'details.*.serialList.*.id' => 'nullable|integer',
        'details.*.serialList.*.serial_no' => 'nullable|string',
        'details.*.serialList.*.batch_id' => 'nullable|string',
        'details.*.serialList.*.maintenanceMode' => 'nullable|boolean',
    ]);

    DB::beginTransaction();

    try {
        $sectorId  = (int) $request->sector_id;
        $vehicleId = (int) $request->vehicle_id;

        $isAuthorBy = filter_var($request->input('isAuthorBy', false), FILTER_VALIDATE_BOOLEAN);

        /*
        |--------------------------------------------------------------------------
        | Product wise request quantity group
        |--------------------------------------------------------------------------
        */
        $requestQtyByProduct = [];

        foreach ($request->details as $detail) {
            $productId = (int) $detail['part_id'];
            $qty       = (float) $detail['quantity'];

            if (!isset($requestQtyByProduct[$productId])) {
                $requestQtyByProduct[$productId] = 0;
            }

            $requestQtyByProduct[$productId] += $qty;
        }

        /*
        |--------------------------------------------------------------------------
        | Stock validation
        |--------------------------------------------------------------------------
        | isAuthorBy true hole stock validation skip hobe.
        |--------------------------------------------------------------------------
        */
        if (!$isAuthorBy) {
            $productIds = array_keys($requestQtyByProduct);
            sort($productIds);

            foreach ($productIds as $productId) {
                $latestStock = FeedStock::where('productId', $productId)
                    ->where('sectorId', $sectorId)
                    ->orderByDesc('id')
                    ->lockForUpdate()
                    ->first();

                if (!$latestStock) {
                    throw ValidationException::withMessages([
                        'stock' => "No stock found for product ID {$productId} in this sector.",
                    ]);
                }

                $stockQty = (float) ($latestStock->closing ?? 0);

                $openPendingQty = (float) TVehicleMaintenancePart::query()
                    ->join('t_vehicle_maintenance_jobs as j', 'j.id', '=', 't_vehicle_maintenance_parts.maintenance_job_id')
                    ->where('t_vehicle_maintenance_parts.part_id', $productId)
                    ->where('j.sector_id', $sectorId)
                    ->where('j.status', 'open')
                    ->sum('t_vehicle_maintenance_parts.quantity');

                $availableQty = $stockQty - $openPendingQty;

                if ($availableQty < 0) {
                    $availableQty = 0;
                }

                $requestQty = (float) $requestQtyByProduct[$productId];

                if ($requestQty > $availableQty) {
                    throw ValidationException::withMessages([
                        'stock' => "Insufficient stock for product ID {$productId}. Stock: {$stockQty}, Open pending: {$openPendingQty}, Available: {$availableQty}, Requested: {$requestQty}.",
                    ]);
                }
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Prepare serials
        |--------------------------------------------------------------------------
        | isAuthorBy true hole prepareDetailsForSave call hobe na.
        | Tai batch/serial validation er jonno atkabe na.
        |--------------------------------------------------------------------------
        */
        if ($isAuthorBy) {
            $preparedDetails = collect($request->input('details', []))
                ->map(function ($detail) use ($isAuthorBy) {
                    $qty       = (float) ($detail['quantity'] ?? 0);
                    $unitPrice = (float) ($detail['unit_price'] ?? 0);

                    return [
                        'part_id'         => $detail['part_id'],
                        'part_name'       => $detail['part_name'] ?? null,
                        'part_type'       => $detail['part_type'] ?? null,
                        'unit'            => $detail['unit'] ?? null,
                        'quantity'        => $qty,

                        'batch_no'        => [],
                        'serial_no'       => [],
                        'serialList'      => [],

                        'unit_price'      => $unitPrice,
                        'total_price'     => $detail['total_price'] ?? ($qty * $unitPrice),
                        'source'          => $detail['source'] ?? null,
                        'is_warranty'     => $detail['is_warranty'] ?? false,
                        'isAuthorBy'      => $isAuthorBy,
                        'remarks'         => $detail['remarks'] ?? null,
                        'subCategoryId'   => $detail['subCategoryId'] ?? null,
                        'childCategoryId' => $detail['childCategoryId'] ?? null,
                    ];
                })
                ->values()
                ->all();
        } else {
            $preparedDetails = $this->prepareDetailsForSave(
                $request->input('details', []),
                $sectorId
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Create maintenance job
        |--------------------------------------------------------------------------
        */
        $productType = $this->makeProductTypeFromDetails($request->input('details', []));

        $mJob = TVehicleMaintenanceJob::create([
            'maintenance_request_id' => $request->maintenance_request_id,
            'workshop_id'            => $request->workshop_id,
            'vehicle_id'             => $request->vehicle_id,
            'sector_id'              => $request->sector_id,
            'job_date'               => $request->job_date,
            'job_no'                 => $request->job_no,
            'job_title'              => $request->job_title,
            'job_description'        => $request->job_description,
            'labor_cost'             => $request->labor_cost,
            'parts_cost'             => $request->parts_cost,
            'other_cost'             => $request->other_cost,
            'discount'               => $request->discount,
            'tax'                    => $request->tax,
            'grand_total'            => $request->grand_total,
            'issue_type'             => $request->issue_type,
            'mechanic_id'            => $request->mechanic_id,
            'performed_by'           => $request->performed_by,
            'job_type'               => $request->job_type,
            'productType'            => $productType,
            'cr_by'                  => auth()->id(),
            'app_by'                 => null,
            'status'                 => 'open',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Create maintenance parts and reserve serials
        |--------------------------------------------------------------------------
        | isAuthorBy true hole serial reserve hobe na.
        |--------------------------------------------------------------------------
        */
        foreach ($preparedDetails as $detail) {
            TVehicleMaintenancePart::create([
                'maintenance_job_id' => $mJob->id,
                'part_id'            => $detail['part_id'],
                'part_name'          => $detail['part_name'] ?? null,
                'part_type'          => $detail['part_type'] ?? null,
                'unit'               => $detail['unit'] ?? null,
                'quantity'           => $detail['quantity'],
                'batch_no'           => $detail['batch_no'] ?? [],
                'unit_price'         => $detail['unit_price'] ?? 0,
                'total_price'        => $detail['total_price'] ?? 0,
                'source'             => $detail['source'] ?? null,
                'is_warranty'        => $detail['is_warranty'] ?? false,
                'isAuthorBy'         => $isAuthorBy,
                'remarks'            => $detail['remarks'] ?? null,
                'subCategoryId'      => $detail['subCategoryId'] ?? null,
                'childCategoryId'    => $detail['childCategoryId'] ?? null,
            ]);

            if (!$isAuthorBy) {
                $this->reserveSerialsForDetail(
                    $detail,
                    $sectorId,
                    $vehicleId
                );
            }
        }

        DB::commit();

        return response()->json([
            'status'  => 'success',
            'message' => 'Maintenance Job created successfully.',
            'data'    => new TVehicleMaintenanceJobResource($mJob->fresh('details')),
        ], 201);

    } catch (ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'status'  => 'error',
            'message' => 'Stock validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating the Maintenance Job.', 500);
    }
}

public function store(Request $request)
{

    // Boolean normalize for form-data

    $normalizeBoolean = function ($value) {
        if ($value === null || $value === '') {
            return false;
        }

        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    };

    $details = $request->input('details', []);

    foreach ($details as $key => $detail) {
        if (isset($detail['isAuthorBy'])) {
            $details[$key]['isAuthorBy'] = $normalizeBoolean($detail['isAuthorBy']);
        }

        if (isset($detail['is_warranty'])) {
            $details[$key]['is_warranty'] = $normalizeBoolean($detail['is_warranty']);
        }

        if (isset($detail['serialList']) && is_array($detail['serialList'])) {
            foreach ($detail['serialList'] as $sKey => $serial) {
                if (isset($serial['maintenanceMode'])) {
                    $details[$key]['serialList'][$sKey]['maintenanceMode'] = $normalizeBoolean($serial['maintenanceMode']);
                }
            }
        }
    }

    $request->merge([
        'isAuthorBy' => $normalizeBoolean($request->input('isAuthorBy', false)),
        'details'    => $details,
        'issue_type' => $this->normalizeIssueTypeIds(
            $request->input('issue_type', $request->input('issueType', $request->input('issueTypes', [])))
        ),
    ]);

    $request->validate([
        'sector_id' => 'required|integer',
        'isAuthorBy' => 'nullable|boolean',

        'details' => 'required|array|min:1',

        'details.*.part_id' => 'required|integer',
        'details.*.part_name' => 'nullable|string',
        'details.*.part_type' => 'nullable|string',
        'details.*.unit' => 'nullable|string',
        'details.*.quantity' => 'required|numeric|min:0.0001',

        'details.*.batch_no' => 'nullable',
        'details.*.batch_no.*' => 'string',

        'details.*.serial_no' => 'nullable|array',
        'details.*.serial_no.*' => 'string',

        'details.*.subCategoryId' => 'nullable|integer',
        'details.*.childCategoryId' => 'nullable|integer',
        'details.*.isAuthorBy' => 'nullable|boolean',

        //
        'details.*.serialList' => 'nullable|array',
        'details.*.serialList.*.id' => 'nullable|integer',
        'details.*.serialList.*.serial_no' => 'nullable|string',
        'details.*.serialList.*.batch_id' => 'nullable|string',
        'details.*.serialList.*.maintenanceMode' => 'nullable|boolean',
    ]);

    DB::beginTransaction();

    try {
        $sectorId  = (int) $request->sector_id;
        $vehicleId = (int) $request->vehicle_id;

        $isAuthorBy = (bool) $request->input('isAuthorBy', false);

        /*
        |--------------------------------------------------------------------------
        | Product wise request quantity group
        |--------------------------------------------------------------------------
        */
        $requestQtyByProduct = [];

        foreach ($request->details as $detail) {
            $productId = (int) $detail['part_id'];
            $qty       = (float) $detail['quantity'];

            if (!isset($requestQtyByProduct[$productId])) {
                $requestQtyByProduct[$productId] = 0;
            }

            $requestQtyByProduct[$productId] += $qty;
        }

        /*
        |--------------------------------------------------------------------------
        | Stock validation
        |--------------------------------------------------------------------------
        | isAuthorBy true hole stock validation skip.
        |--------------------------------------------------------------------------
        */
        if (!$isAuthorBy) {
            $productIds = array_keys($requestQtyByProduct);
            sort($productIds);

            foreach ($productIds as $productId) {
                $latestStock = FeedStock::where('productId', $productId)
                    ->where('sectorId', $sectorId)
                    ->orderByDesc('id')
                    ->lockForUpdate()
                    ->first();

                if (!$latestStock) {
                    throw ValidationException::withMessages([
                        'stock' => "No stock found for product ID {$productId} in this sector.",
                    ]);
                }

                $stockQty = (float) ($latestStock->closing ?? 0);

                $openPendingQty = (float) TVehicleMaintenancePart::query()
                    ->join('t_vehicle_maintenance_jobs as j', 'j.id', '=', 't_vehicle_maintenance_parts.maintenance_job_id')
                    ->where('t_vehicle_maintenance_parts.part_id', $productId)
                    ->where('j.sector_id', $sectorId)
                    ->where('j.status', 'open')
                    ->sum('t_vehicle_maintenance_parts.quantity');

                $availableQty = $stockQty - $openPendingQty;

                if ($availableQty < 0) {
                    $availableQty = 0;
                }

                $requestQty = (float) $requestQtyByProduct[$productId];

                if ($requestQty > $availableQty) {
                    throw ValidationException::withMessages([
                        'stock' => "Insufficient stock for product ID {$productId}. Stock: {$stockQty}, Open pending: {$openPendingQty}, Available: {$availableQty}, Requested: {$requestQty}.",
                    ]);
                }
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Prepare serials
        */
        if ($isAuthorBy) {
            $preparedDetails = collect($request->input('details', []))
                ->map(function ($detail) use ($isAuthorBy) {
                    $qty       = (float) ($detail['quantity'] ?? 0);
                    $unitPrice = (float) ($detail['unit_price'] ?? 0);

                    return [
                        'part_id'         => $detail['part_id'],
                        'part_name'       => $detail['part_name'] ?? null,
                        'part_type'       => $detail['part_type'] ?? null,
                        'unit'            => $detail['unit'] ?? null,
                        'quantity'        => $qty,

                        'batch_no'        => [],
                        'serial_no'       => [],
                        'serialList'      => [],

                        'unit_price'      => $unitPrice,
                        'total_price'     => $detail['total_price'] ?? ($qty * $unitPrice),
                        'source'          => $detail['source'] ?? null,
                        'is_warranty'     => $detail['is_warranty'] ?? false,
                        'isAuthorBy'      => $isAuthorBy,
                        'remarks'         => $detail['remarks'] ?? null,
                        'subCategoryId'   => $detail['subCategoryId'] ?? null,
                        'childCategoryId' => $detail['childCategoryId'] ?? null,
                    ];
                })
                ->values()
                ->all();
        } else {
            $preparedDetails = $this->prepareDetailsForSave(
                $request->input('details', []),
                $sectorId
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Create maintenance job
        |--------------------------------------------------------------------------
        */
        $productType = $this->makeProductTypeFromDetails($request->input('details', []));

        $mJob = TVehicleMaintenanceJob::create([
            'maintenance_request_id' => $request->maintenance_request_id,
            'workshop_id'            => $request->workshop_id,
            'vehicle_id'             => $request->vehicle_id,
            'sector_id'              => $request->sector_id,
            'job_date'               => $request->job_date,
            'job_no'                 => $request->job_no,
            'job_title'              => $request->job_title,
            'job_description'        => $request->job_description,
            'labor_cost'             => $request->labor_cost,
            'parts_cost'             => $request->parts_cost,
            'other_cost'             => $request->other_cost,
            'discount'               => $request->discount,
            'tax'                    => $request->tax,
            // 'grand_total'            => $request->grand_total,
            'issue_type'             => $request->issue_type,
            'mechanic_id'            => $request->mechanic_id,
            'driver_id'            => $request->driver_id,
            'performed_by'           => $request->performed_by,
            'maintenanceOdometer'    => $request->maintenanceOdometer,
            'job_type'               => $request->job_type,
            'productType'            => $productType,
            'cr_by'                  => auth()->id(),
            'app_by'                 => null,
            'status'                 => 'open',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Create maintenance parts and reserve serials
        |--------------------------------------------------------------------------
        | isAuthorBy true hole serial not reserve .
        |--------------------------------------------------------------------------
        */
        foreach ($preparedDetails as $detail) {
            TVehicleMaintenancePart::create([
                'maintenance_job_id' => $mJob->id,
                'part_id'            => $detail['part_id'],
                'part_name'          => $detail['part_name'] ?? null,
                'part_type'          => $detail['part_type'] ?? null,
                'unit'               => $detail['unit'] ?? null,
                'quantity'           => $detail['quantity'],
                'batch_no'           => $detail['batch_no'] ?? [],
                'unit_price'         => $detail['unit_price'] ?? 0,
                // 'total_price'        => $detail['total_price'] ?? 0,
                'source'             => $detail['source'] ?? null,
                'is_warranty'        => $detail['is_warranty'] ?? false,
                'isAuthorBy'         => $isAuthorBy,
                'remarks'            => $detail['remarks'] ?? null,
                'subCategoryId'      => $detail['subCategoryId'] ?? null,
                'childCategoryId'    => $detail['childCategoryId'] ?? null,
            ]);

            if (!$isAuthorBy) {
                $this->reserveSerialsForDetail(
                    $detail,
                    $sectorId,
                    $vehicleId
                );
            }
        }

          // important line
        $this->syncMaintenanceJobPartsCost($mJob->id);
        DB::commit();

        return response()->json([
            'status'  => 'success',
            'message' => 'Maintenance Job created successfully.',
            'data'    => new TVehicleMaintenanceJobResource($mJob->fresh('details')),
        ], 201);

    } catch (ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'status'  => 'error',
            'message' => 'Stock validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating the Maintenance Job.', 500);
    }
}

    public function show($id)
    {
        $row = TVehicleMaintenanceJob::findOrFail($id);
        return new TVehicleMaintenanceJobResource($row);
    }

public function update000(Request $request, $id)
{
      /*
    |--------------------------------------------------------------------------
    | Boolean normalize for form-data
    |--------------------------------------------------------------------------
    */
    $normalizeBoolean = function ($value) {
        if ($value === null || $value === '') {
            return false;
        }

        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    };

    $details = $request->input('details', []);

    foreach ($details as $key => $detail) {
        if (isset($detail['isAuthorBy'])) {
            $details[$key]['isAuthorBy'] = $normalizeBoolean($detail['isAuthorBy']);
        }

        if (isset($detail['is_warranty'])) {
            $details[$key]['is_warranty'] = $normalizeBoolean($detail['is_warranty']);
        }

        if (isset($detail['serialList']) && is_array($detail['serialList'])) {
            foreach ($detail['serialList'] as $sKey => $serial) {
                if (isset($serial['maintenanceMode'])) {
                    $details[$key]['serialList'][$sKey]['maintenanceMode'] = $normalizeBoolean($serial['maintenanceMode']);
                }
            }
        }
    }

    $request->merge([
        'isAuthorBy' => $normalizeBoolean($request->input('isAuthorBy', false)),
        'details'    => $details,
    ]);

    $request->validate([
        'sector_id' => 'required|integer',
        'isAuthorBy'  => 'nullable|boolean',

        'details' => 'required|array|min:1',

        'details.*.part_id' => 'required|integer',
        'details.*.part_name' => 'nullable|string',
        'details.*.part_type' => 'nullable|string',
        'details.*.unit' => 'nullable|string',
        'details.*.quantity' => 'required|numeric|min:0.0001',

        'details.*.batch_no' => 'nullable',
        'details.*.batch_no.*' => 'string',

        'details.*.serial_no' => 'nullable|array',
        'details.*.serial_no.*' => 'string',

        'details.*.subCategoryId' => 'nullable|integer',
        'details.*.childCategoryId' => 'nullable|integer',
        'details.*.isAuthorBy' => 'nullable|boolean',


        //
        'details.*.serialList' => 'nullable|array',
        'details.*.serialList.*.id' => 'nullable|integer',
        'details.*.serialList.*.serial_no' => 'nullable|string',
        'details.*.serialList.*.batch_id' => 'nullable|string',
        'details.*.serialList.*.maintenanceMode' => 'nullable|boolean',
    ]);

    DB::beginTransaction();

    try {
        $mJob = TVehicleMaintenanceJob::with('details')
            ->lockForUpdate()
            ->find($id);

        if (!$mJob) {
            DB::rollBack();

            return response()->json([
                'status'  => 'error',
                'message' => 'Maintenance Job not found.',
            ], 404);
        }

        if (in_array(strtolower((string) $mJob->status), ['completed', 'billed'], true)) {
            DB::rollBack();

            return response()->json([
                'status'  => 'error',
                'message' => 'Cannot update a completed or billed Maintenance Job.',
            ], 403);
        }

        $oldVehicleId = (int) $mJob->vehicle_id;
        $oldSectorId  = (int) $mJob->sector_id;

        $sectorId     = (int) $request->sector_id;
        $newVehicleId = (int) ($request->vehicle_id ?: $oldVehicleId);

        $isAuthorBy = (bool) $request->input('isAuthorBy', false);

        /*
        |--------------------------------------------------------------------------
        | Product wise request quantity group
        |--------------------------------------------------------------------------
        */
        $requestQtyByProduct = [];

        foreach ($request->details as $detail) {
            $productId = (int) $detail['part_id'];
            $qty       = (float) $detail['quantity'];

            if (!isset($requestQtyByProduct[$productId])) {
                $requestQtyByProduct[$productId] = 0;
            }

            $requestQtyByProduct[$productId] += $qty;
        }

        /*
        |--------------------------------------------------------------------------
        | Stock validation
        |--------------------------------------------------------------------------
        */

        $productIds = array_keys($requestQtyByProduct);
        sort($productIds);

        if (!$isAuthorBy) {
        foreach ($productIds as $productId) {
            $latestStock = FeedStock::where('productId', $productId)
                ->where('sectorId', $sectorId)
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            if (!$latestStock) {
                throw ValidationException::withMessages([
                    'stock' => "No stock found for product ID {$productId} in this sector.",
                ]);
            }

            $stockQty = (float) ($latestStock->closing ?? 0);

            $otherOpenPendingQty = (float) TVehicleMaintenancePart::query()
                ->join('t_vehicle_maintenance_jobs as j', 'j.id', '=', 't_vehicle_maintenance_parts.maintenance_job_id')
                ->where('t_vehicle_maintenance_parts.part_id', $productId)
                ->where('j.sector_id', $sectorId)
                ->where('j.status', 'open')
                ->where('j.id', '!=', $mJob->id)
                ->sum('t_vehicle_maintenance_parts.quantity');

            $availableQty = $stockQty - $otherOpenPendingQty;

            if ($availableQty < 0) {
                $availableQty = 0;
            }

            $requestQty = (float) $requestQtyByProduct[$productId];

            if ($requestQty > $availableQty) {
                throw ValidationException::withMessages([
                    'stock' => "Insufficient stock for product ID {$productId}. Stock: {$stockQty}, Other open pending: {$otherOpenPendingQty}, Available: {$availableQty}, Requested: {$requestQty}.",
                ]);
            }
        }
    }

        /*
        |--------------------------------------------------------------------------
        | Release old reserved serials
        |--------------------------------------------------------------------------
        */
        $this->releaseOldReservedSerials($mJob);

        /*
        |--------------------------------------------------------------------------
        | Prepare new serials
        |--------------------------------------------------------------------------
        */
        if ($isAuthorBy) {
            $preparedDetails = collect($request->input('details', []))
                ->map(function ($detail) use ($isAuthorBy) {
                    $qty       = (float) ($detail['quantity'] ?? 0);
                    $unitPrice = (float) ($detail['unit_price'] ?? 0);

                    return [
                        'part_id'         => $detail['part_id'],
                        'part_name'       => $detail['part_name'] ?? null,
                        'part_type'       => $detail['part_type'] ?? null,
                        'unit'            => $detail['unit'] ?? null,
                        'quantity'        => $qty,

                        'batch_no'        => [],
                        'serial_no'       => [],
                        'serialList'      => [],

                        'unit_price'      => $unitPrice,
                        'source'          => $detail['source'] ?? null,
                        'is_warranty'     => $detail['is_warranty'] ?? false,
                        'isAuthorBy'      => $isAuthorBy,
                        'remarks'         => $detail['remarks'] ?? null,
                        'subCategoryId'   => $detail['subCategoryId'] ?? null,
                        'childCategoryId' => $detail['childCategoryId'] ?? null,

                        '_batchNos'       => [],
                        '_serialNos'      => [],
                    ];
                })
                ->values()
                ->all();
        } else {
            $preparedDetails = $this->prepareDetailsForSave(
                $request->input('details', []),
                $sectorId
            );
        }
        /*
        |--------------------------------------------------------------------------
        | Update job
        |--------------------------------------------------------------------------
        */
        $productType = $this->makeProductTypeFromDetails($request->input('details', []));

        $mJob->update([
            'maintenance_request_id' => $request->maintenance_request_id,
            'workshop_id'            => $request->workshop_id,
            'vehicle_id'             => $newVehicleId,
            'sector_id'              => $request->sector_id,
            'job_date'               => $request->job_date,
            'job_title'              => $request->job_title,
            'job_description'        => $request->job_description,
            'labor_cost'             => $request->labor_cost,
            'parts_cost'             => $request->parts_cost,
            'other_cost'             => $request->other_cost,
            'discount'               => $request->discount,
            'tax'                    => $request->tax,
            // 'grand_total'            => $request->grand_total,
            'issue_type'             => $request->issue_type,
            'mechanic_id'            => $request->mechanic_id,
            'performed_by'           => $request->performed_by,
            'job_type'               => $request->job_type,
            'productType'            => $productType,
        ]);

        /*
        |--------------------------------------------------------------------------
        | Delete old parts
        |--------------------------------------------------------------------------
        */
        TVehicleMaintenancePart::where('maintenance_job_id', $mJob->id)->delete();

        /*
        |--------------------------------------------------------------------------
        | Create new parts and reserve new serials
        |--------------------------------------------------------------------------
        */
        $createdParts = collect();

        foreach ($preparedDetails as $detail) {
            $part = TVehicleMaintenancePart::create([
                'maintenance_job_id' => $mJob->id,
                'part_id'            => $detail['part_id'],
                'part_name'          => $detail['part_name'] ?? null,
                'part_type'          => $detail['part_type'] ?? null,
                'unit'               => $detail['unit'] ?? null,
                'quantity'           => $detail['quantity'],
                'batch_no'           => $detail['batch_no'] ?? [],
                'unit_price'         => $detail['unit_price'] ?? 0,
                // 'total_price'        => $detail['total_price'] ?? 0,
                'source'             => $detail['source'] ?? null,
                'is_warranty'        => $detail['is_warranty'] ?? false,
                //'isAuthorBy'         => $detail['isAuthorBy'] ?? false,
                'isAuthorBy' => $isAuthorBy,
                'remarks'            => $detail['remarks'] ?? null,
                'subCategoryId'      => $detail['subCategoryId'] ?? null,
                'childCategoryId'    => $detail['childCategoryId'] ?? null,
            ]);

            if (!$isAuthorBy) {
                $this->reserveSerialsForDetail(
                    $detail,
                    $sectorId,
                    $newVehicleId
                );
            }

            $part->request_serial_no = $detail['_serialNos'] ?? [];

            $createdParts->push($part);
        }

        $mJob->load('details');

        $partsWithSerials = $createdParts->map(function ($part) {
            return [
                'id'              => $part->id,
                'part_id'         => $part->part_id,
                'part_name'       => $part->part_name,
                'part_type'       => $part->part_type,
                'unit'            => $part->unit,
                'quantity'        => $part->quantity,
                'unit_price'      => $part->unit_price,
                'total_price'     => $part->total_price,
                'batch_no'        => $part->batch_no,
                'subCategoryId'   => $part->subCategoryId,
                'childCategoryId' => $part->childCategoryId,
                'serial_no'       => $part->request_serial_no ?? [],
            ];
        })->values();

        DB::commit();

        return response()->json([
            'status'  => 'success',
            'message' => 'Maintenance Job updated successfully.',
            'data'    => [
                'job'   => $mJob->fresh('details'),
                'parts' => $partsWithSerials,
            ],
        ], 200);

    } catch (ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'status'  => 'error',
            'message' => 'Stock validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Maintenance Job update failed.', 500);
    }
}

public function update(Request $request, $id)
{
      /*
    |--------------------------------------------------------------------------
    | Boolean normalize for form-data
    |--------------------------------------------------------------------------
    */
    $normalizeBoolean = function ($value) {
        if ($value === null || $value === '') {
            return false;
        }

        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    };

    $details = $request->input('details', []);

    foreach ($details as $key => $detail) {
        if (isset($detail['isAuthorBy'])) {
            $details[$key]['isAuthorBy'] = $normalizeBoolean($detail['isAuthorBy']);
        }

        if (isset($detail['is_warranty'])) {
            $details[$key]['is_warranty'] = $normalizeBoolean($detail['is_warranty']);
        }

        if (isset($detail['serialList']) && is_array($detail['serialList'])) {
            foreach ($detail['serialList'] as $sKey => $serial) {
                if (isset($serial['maintenanceMode'])) {
                    $details[$key]['serialList'][$sKey]['maintenanceMode'] = $normalizeBoolean($serial['maintenanceMode']);
                }
            }
        }
    }

    $request->merge([
        'isAuthorBy' => $normalizeBoolean($request->input('isAuthorBy', false)),
        'details'    => $details,
    ]);

    $request->validate([
        'sector_id' => 'required|integer',
        'isAuthorBy'  => 'nullable|boolean',

        'details' => 'required|array|min:1',

        // important for existing row update
        'details.*.id' => 'nullable|integer',

        'details.*.part_id' => 'required|integer',
        'details.*.part_name' => 'nullable|string',
        'details.*.part_type' => 'nullable|string',
        'details.*.unit' => 'nullable|string',
        'details.*.quantity' => 'required|numeric|min:0.0001',

        'details.*.batch_no' => 'nullable',
        'details.*.batch_no.*' => 'string',

        'details.*.serial_no' => 'nullable|array',
        'details.*.serial_no.*' => 'string',

        'details.*.subCategoryId' => 'nullable|integer',
        'details.*.childCategoryId' => 'nullable|integer',
        'details.*.isAuthorBy' => 'nullable|boolean',

        //
        'details.*.serialList' => 'nullable|array',
        'details.*.serialList.*.id' => 'nullable|integer',
        'details.*.serialList.*.serial_no' => 'nullable|string',
        'details.*.serialList.*.batch_id' => 'nullable|string',
        'details.*.serialList.*.maintenanceMode' => 'nullable|boolean',
    ]);

    DB::beginTransaction();

    try {
        $mJob = TVehicleMaintenanceJob::with('details')
            ->lockForUpdate()
            ->find($id);

        if (!$mJob) {
            DB::rollBack();

            return response()->json([
                'status'  => 'error',
                'message' => 'Maintenance Job not found.',
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | Completed / Billed update block
        |--------------------------------------------------------------------------
        */
        if (in_array(strtolower((string) $mJob->status), ['completed', 'billed'], true)) {
            DB::rollBack();

            return response()->json([
                'status'  => 'error',
                'message' => 'Cannot update a completed or billed Maintenance Job.',
            ], 403);
        }

        $oldVehicleId = (int) $mJob->vehicle_id;
        $oldSectorId  = (int) $mJob->sector_id;

        $sectorId     = (int) $request->sector_id;
        $newVehicleId = (int) ($request->vehicle_id ?: $oldVehicleId);

        $isAuthorBy = (bool) $request->input('isAuthorBy', false);

        /*
        |--------------------------------------------------------------------------
        | Product wise request quantity group
        |--------------------------------------------------------------------------
        */
        $requestQtyByProduct = [];

        foreach ($request->details as $detail) {
            $productId = (int) $detail['part_id'];
            $qty       = (float) $detail['quantity'];

            if (!isset($requestQtyByProduct[$productId])) {
                $requestQtyByProduct[$productId] = 0;
            }

            $requestQtyByProduct[$productId] += $qty;
        }

        /*
        |--------------------------------------------------------------------------
        | Stock validation
        |--------------------------------------------------------------------------
        */
        $productIds = array_keys($requestQtyByProduct);
        sort($productIds);

        if (!$isAuthorBy) {
            foreach ($productIds as $productId) {
                $latestStock = FeedStock::where('productId', $productId)
                    ->where('sectorId', $sectorId)
                    ->orderByDesc('id')
                    ->lockForUpdate()
                    ->first();

                if (!$latestStock) {
                    throw ValidationException::withMessages([
                        'stock' => "No stock found for product ID {$productId} in this sector.",
                    ]);
                }

                $stockQty = (float) ($latestStock->closing ?? 0);

                $otherOpenPendingQty = (float) TVehicleMaintenancePart::query()
                    ->join('t_vehicle_maintenance_jobs as j', 'j.id', '=', 't_vehicle_maintenance_parts.maintenance_job_id')
                    ->where('t_vehicle_maintenance_parts.part_id', $productId)
                    ->where('j.sector_id', $sectorId)
                    ->where('j.status', 'open')
                    ->where('j.id', '!=', $mJob->id)
                    ->sum('t_vehicle_maintenance_parts.quantity');

                $availableQty = $stockQty - $otherOpenPendingQty;

                if ($availableQty < 0) {
                    $availableQty = 0;
                }

                $requestQty = (float) $requestQtyByProduct[$productId];

                if ($requestQty > $availableQty) {
                    throw ValidationException::withMessages([
                        'stock' => "Insufficient stock for product ID {$productId}. Stock: {$stockQty}, Other open pending: {$otherOpenPendingQty}, Available: {$availableQty}, Requested: {$requestQty}.",
                    ]);
                }
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Release old reserved serials
        |--------------------------------------------------------------------------
        */
        $this->releaseOldReservedSerials($mJob);

        /*
        |--------------------------------------------------------------------------
        | Prepare new serials
        |--------------------------------------------------------------------------
        */
        if ($isAuthorBy) {
            $preparedDetails = collect($request->input('details', []))
                ->map(function ($detail) use ($isAuthorBy) {
                    $qty       = (float) ($detail['quantity'] ?? 0);
                    $unitPrice = (float) ($detail['unit_price'] ?? 0);

                    return [
                        'id'              => $detail['id'] ?? null,

                        'part_id'         => $detail['part_id'],
                        'part_name'       => $detail['part_name'] ?? null,
                        'part_type'       => $detail['part_type'] ?? null,
                        'unit'            => $detail['unit'] ?? null,
                        'quantity'        => $qty,

                        'batch_no'        => [],
                        'serial_no'       => [],
                        'serialList'      => [],

                        'unit_price'      => $unitPrice,
                        'total_price'     => $detail['total_price'] ?? ($qty * $unitPrice),
                        'source'          => $detail['source'] ?? null,
                        'is_warranty'     => $detail['is_warranty'] ?? false,
                        'isAuthorBy'      => $isAuthorBy,
                        'remarks'         => $detail['remarks'] ?? null,
                        'subCategoryId'   => $detail['subCategoryId'] ?? null,
                        'childCategoryId' => $detail['childCategoryId'] ?? null,

                        '_batchNos'       => [],
                        '_serialNos'      => [],
                    ];
                })
                ->values()
                ->all();
        } else {
            $preparedDetails = $this->prepareDetailsForSave(
                $request->input('details', []),
                $sectorId
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Keep original detail id inside preparedDetails
        |--------------------------------------------------------------------------
        */
        $originalDetails = collect($request->input('details', []))->values();

        $preparedDetails = collect($preparedDetails)
            ->map(function ($detail, $index) use ($originalDetails) {
                $original = $originalDetails->get($index, []);

                $detail['id'] = $original['id'] ?? ($detail['id'] ?? null);

                if (!isset($detail['total_price'])) {
                    $qty       = (float) ($detail['quantity'] ?? 0);
                    $unitPrice = (float) ($detail['unit_price'] ?? 0);

                    $detail['total_price'] = $original['total_price'] ?? ($qty * $unitPrice);
                }

                return $detail;
            })
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Update job
        |--------------------------------------------------------------------------
        */
        $productType = $this->makeProductTypeFromDetails($request->input('details', []));

        $issueTypeIds = $this->normalizeIssueTypeIds(
            $request->input('issue_type', $request->input('issueType', $request->input('issueTypes', $mJob->issue_type)))
        );

        $mJob->update([
            'maintenance_request_id' => $request->maintenance_request_id,
            'workshop_id'            => $request->workshop_id,
            'vehicle_id'             => $newVehicleId,
            'sector_id'              => $request->sector_id,
            'job_date'               => $request->job_date,
            'job_title'              => $request->job_title,
            'job_description'        => $request->job_description,
            'labor_cost'             => $request->labor_cost,
            'parts_cost'             => $request->parts_cost,
            'other_cost'             => $request->other_cost,
            'discount'               => $request->discount,
            'tax'                    => $request->tax,
            // 'grand_total'            => $request->grand_total,
           // 'issue_type'             => $request->issue_type,
           'issue_type' => $issueTypeIds,
            'mechanic_id'            => $request->mechanic_id,
            'driver_id'            => $request->driver_id,
            'performed_by'           => $request->performed_by,
            'maintenanceOdometer'    => $request->maintenanceOdometer,
            'job_type'               => $request->job_type,
            'productType'            => $productType,
        ]);

        /*
        |--------------------------------------------------------------------------
        | Update existing parts, create new parts, delete removed parts
        |--------------------------------------------------------------------------
        */
        $createdParts = collect();
        $incomingPartIds = [];

        foreach ($preparedDetails as $detail) {
            $partData = [
                'maintenance_job_id' => $mJob->id,
                'part_id'            => $detail['part_id'],
                'part_name'          => $detail['part_name'] ?? null,
                'part_type'          => $detail['part_type'] ?? null,
                'unit'               => $detail['unit'] ?? null,
                'quantity'           => $detail['quantity'],
                'batch_no'           => $detail['batch_no'] ?? [],
                'unit_price'         => $detail['unit_price'] ?? 0,
                'total_price'        => $detail['total_price'] ?? 0,
                'source'             => $detail['source'] ?? null,
                'is_warranty'        => $detail['is_warranty'] ?? false,
                'isAuthorBy'         => $isAuthorBy,
                'remarks'            => $detail['remarks'] ?? null,
                'subCategoryId'      => $detail['subCategoryId'] ?? null,
                'childCategoryId'    => $detail['childCategoryId'] ?? null,
            ];

            /*
            |--------------------------------------------------------------------------
            | Existing row update by details.id
            |--------------------------------------------------------------------------
            */
            $part = null;

            if (!empty($detail['id'])) {
                $part = TVehicleMaintenancePart::where('maintenance_job_id', $mJob->id)
                    ->where('id', $detail['id'])
                    ->first();

                if ($part) {
                    $part->update($partData);
                }
            }

            /*
            |--------------------------------------------------------------------------
            | New row create
            |--------------------------------------------------------------------------
            */
            if (!$part) {
                $part = TVehicleMaintenancePart::create($partData);
            }

            $incomingPartIds[] = $part->id;

            if (!$isAuthorBy) {
                $this->reserveSerialsForDetail(
                    $detail,
                    $sectorId,
                    $newVehicleId
                );
            }

            $part->request_serial_no = $detail['_serialNos'] ?? [];

            $createdParts->push($part);
        }

        /*
        |--------------------------------------------------------------------------
        | Soft delete only removed parts
        |--------------------------------------------------------------------------
        */
        TVehicleMaintenancePart::where('maintenance_job_id', $mJob->id)
            ->whereNotIn('id', $incomingPartIds)
            ->delete();

        /*
        |--------------------------------------------------------------------------
        | Sync parts cost
        |--------------------------------------------------------------------------
        */
        $this->syncMaintenanceJobPartsCost($mJob->id);

        $mJob->load('details');

        $partsWithSerials = $createdParts->map(function ($part) {
            return [
                'id'              => $part->id,
                'part_id'         => $part->part_id,
                'part_name'       => $part->part_name,
                'part_type'       => $part->part_type,
                'unit'            => $part->unit,
                'quantity'        => $part->quantity,
                'unit_price'      => $part->unit_price,
                'total_price'     => $part->total_price,
                'batch_no'        => $part->batch_no,
                'subCategoryId'   => $part->subCategoryId,
                'childCategoryId' => $part->childCategoryId,
                'serial_no'       => $part->request_serial_no ?? [],
            ];
        })->values();

        DB::commit();

        return response()->json([
            'status'  => 'success',
            'message' => 'Maintenance Job updated successfully.',
            'data'    => [
                'job'   => $mJob->fresh('details'),
                'parts' => $partsWithSerials,
            ],
        ], 200);

    } catch (ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'status'  => 'error',
            'message' => 'Stock validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Maintenance Job update failed.', 500);
    }
}

    public function destroy($id)
    {
        TVehicleMaintenanceJob::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }

    //

// public function updateStatus000(
//         Request $r,
//         $id,
//         VehicleMaintenanceStockService $stockService,
//         VehicleLedgerSyncService $vehicleLedgerSync
//     ) {
//         $status = strtolower(trim((string) $r->input('status')));

//         $result = null;
//         $requestUpdated = false;

//         $serialIssueResult = [
//             'issued' => false,
//             'count'  => 0,
//         ];

//         DB::beginTransaction();

//         try {
//             $job = TVehicleMaintenanceJob::with('details')
//                 ->lockForUpdate()
//                 ->findOrFail($id);

//             $oldStatus = strtolower((string) $job->status);

//             $isAuthorBy = filter_var(
//                 $r->input(
//                     'isAuthorBy',
//                     $job->getAttribute('isAuthorBy')
//                     ?? $job->getAttribute('is_author_by')
//                     ?? false
//                 ),
//                 FILTER_VALIDATE_BOOLEAN
//             );

//             // update job status
//             $job->status = $status;
//             $job->app_by = auth()->id();
//             $job->save();

//             // linked request update
//             if ($status === 'completed' && !empty($job->maintenance_request_id)) {
//                 $requestUpdated = TVehicleMaintenanceRequest::where('id', $job->maintenance_request_id)
//                     ->update([
//                         'status'     => 'valid',
//                         'app_by'     => auth()->id(),
//                         'updated_at' => now(),
//                     ]) > 0;
//             }

//             /*
//             |--------------------------------------------------------------------------
//             | Stock posting + reserved serial issue
//             |--------------------------------------------------------------------------
//             */
//             if ($status === 'completed' && $oldStatus !== 'completed') {

//                 // stock / ledger posting

//                 // $result = $stockService->postOnCompleted($job, auth()->id());

//                 $result = $stockService->postOnCompleted($job, auth()->id(), $isAuthorBy);

//                 $issuedSerialCount = 0;

//                 foreach ($job->details as $part) {
//                     $productId = (int) ($part->part_id ?? 0);
//                     $qty       = (float) ($part->quantity ?? 0);

//                     if ($productId <= 0 || $qty <= 0) {
//                         continue;
//                     }

//                     /*
//                     |--------------------------------------------------------------------------
//                     | Only serial product issue
//                     |--------------------------------------------------------------------------
//                     */
//                     $isSerialProduct = (bool) Product::where('id', $productId)->value('sn');

//                     if (!$isSerialProduct) {
//                         continue;
//                     }

//                     /*
//                     |--------------------------------------------------------------------------
//                     | Serial product qty integer must
//                     |--------------------------------------------------------------------------
//                     */
//                     if (floor($qty) != $qty) {
//                         throw ValidationException::withMessages([
//                             'serial' => "Serial product quantity must be integer for product ID {$productId}.",
//                         ]);
//                     }

//                     $qty = (int) $qty;

//                     /*
//                     |--------------------------------------------------------------------------
//                     | Reserved serial find
//                     |--------------------------------------------------------------------------
//                     */
//                     $serialIds = InventorySerial::where('product_id', $productId)
//                         ->where('sector_id', $job->sector_id)
//                         ->where('issued_vehicle_id', $job->vehicle_id)
//                         ->where('status', 'reserved')
//                         ->lockForUpdate()
//                         ->orderBy('id')
//                         ->limit($qty)
//                         ->pluck('id')
//                         ->values()
//                         ->all();

//                     if (count($serialIds) < $qty) {
//                         throw ValidationException::withMessages([
//                             'serial' => "Reserved serial not found enough for product ID {$productId}. Required: {$qty}, Found: " . count($serialIds),
//                         ]);
//                     }

//                     InventorySerial::whereIn('id', $serialIds)
//                         ->update([
//                             'status'          => 'issued',
//                             'activation_date' => $job->job_date,
//                             'updated_at'      => now(),
//                         ]);

//                     $issuedSerialCount += count($serialIds);
//                 }

//                 $serialIssueResult = [
//                     'issued' => $issuedSerialCount > 0,
//                     'count'  => $issuedSerialCount,
//                 ];
//             }

//             // vehicle ledger sync
//             $vehicle = TVehicle::lockForUpdate()->find($job->vehicle_id);

//             if ($vehicle && in_array(strtolower((string) $vehicle->status), ['active', 'maintenance'], true)) {
//                 $vehicleLedgerSync->syncVehicleLedgerCost($vehicle);
//             }

//             DB::commit();

//             return response()->json([
//                 'message' => 'Status updated successfully',
//                 'data'    => new TVehicleMaintenanceJobResource($job->fresh()),
//                 'request_status_updated' => $requestUpdated,
//                 'stock_posting' => $result,
//                 'serial_issue'  => $serialIssueResult,
//             ], 200);

//         } catch (ValidationException $e) {
//             DB::rollBack();

//             return response()->json([
//                 'message' => 'Status validation failed',
//                 'errors'  => $e->errors(),
//             ], 422);

//         } catch (\Throwable $e) {
//             DB::rollBack();

//             return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Status update failed', 500);
//         }
// }

public function updateStatus(
    Request $r,
    $id,
    VehicleMaintenanceStockService $stockService,
    VehicleLedgerSyncService $vehicleLedgerSync
) {
    $status = strtolower(trim((string) $r->input('status')));

    $result = null;
    $requestUpdated = false;

    $serialIssueResult = [
        'issued' => false,
        'count'  => 0,
    ];

    /*
    |--------------------------------------------------------------------------
    | Boolean Helper
    |--------------------------------------------------------------------------
    | DB - true/false, 1/0, "true"/"false" sob handle .
    */
    $toBool = function ($value): bool {
        if (is_bool($value)) {
            return $value;
        }

        if (is_numeric($value)) {
            return (int) $value === 1;
        }

        $value = strtolower(trim((string) $value));

        return in_array($value, ['1', 'true', 'yes', 'y'], true);
    };

    DB::beginTransaction();

    try {
        $job = TVehicleMaintenanceJob::with('details')
            ->lockForUpdate()
            ->findOrFail($id);

        $oldStatus = strtolower((string) $job->status);

        // update job status
        $job->status = $status;
        $job->app_by = auth()->id();
        $job->save();

        // linked request update
        if ($status === 'completed' && !empty($job->maintenance_request_id)) {
            $requestUpdated = TVehicleMaintenanceRequest::where('id', $job->maintenance_request_id)
                ->update([
                    'status'     => 'completed',
                    'app_by'     => auth()->id(),
                    'updated_at' => now(),
                ]) > 0;
        }

        /*
        |--------------------------------------------------------------------------
        | Stock posting + reserved serial issue
        |--------------------------------------------------------------------------
        */
        if ($status === 'completed' && $oldStatus !== 'completed') {

            /*
            |--------------------------------------------------------------------------
            | Stock / Ledger Posting
            |--------------------------------------------------------------------------
            | isAuthorBy frontend theke asbe na.
            | Service details table er isAuthorBy column dekhe nijey decision nibe.
            */
            $result = $stockService->postOnCompleted($job, auth()->id());

            $issuedSerialCount = 0;

            foreach ($job->details as $part) {
                $productId = (int) ($part->part_id ?? 0);
                $qty       = (float) ($part->quantity ?? 0);

                if ($productId <= 0 || $qty <= 0) {
                    continue;
                }

                /*
                |--------------------------------------------------------------------------
                | isAuthorBy true hole serial validation skip
                |--------------------------------------------------------------------------
                | Ei value t_vehicle_maintenance_parts table theke ashbe.
                */
                $partIsAuthorBy = $toBool(
                    $part->getAttribute('isAuthorBy')
                    ?? $part->getAttribute('is_author_by')
                    ?? false
                );

                if ($partIsAuthorBy) {
                    continue;
                }

                /*
                |--------------------------------------------------------------------------
                | Only serial product issue
                |--------------------------------------------------------------------------
                */
                $isSerialProduct = (bool) Product::where('id', $productId)->value('sn');

                if (!$isSerialProduct) {
                    continue;
                }

                /*
                |--------------------------------------------------------------------------
                | Serial product qty integer must
                |--------------------------------------------------------------------------
                */
                if (floor($qty) != $qty) {
                    throw ValidationException::withMessages([
                        'serial' => "Serial product quantity must be integer for product ID {$productId}.",
                    ]);
                }

                $qty = (int) $qty;

                /*
                |--------------------------------------------------------------------------
                | Reserved serial find
                |--------------------------------------------------------------------------
                */
                $serialIds = InventorySerial::where('product_id', $productId)
                    ->where('sector_id', $job->sector_id)
                    ->where('issued_vehicle_id', $job->vehicle_id)
                    ->where('status', 'reserved')
                    ->lockForUpdate()
                    ->orderBy('id')
                    ->limit($qty)
                    ->pluck('id')
                    ->values()
                    ->all();

                if (count($serialIds) < $qty) {
                    throw ValidationException::withMessages([
                        'serial' => "Reserved serial not found enough for product ID {$productId}. Required: {$qty}, Found: " . count($serialIds),
                    ]);
                }

                InventorySerial::whereIn('id', $serialIds)
                    ->update([
                        'status'          => 'issued',
                        'activation_date' => $job->job_date,
                        'updated_at'      => now(),
                    ]);

                $issuedSerialCount += count($serialIds);
            }

            $serialIssueResult = [
                'issued' => $issuedSerialCount > 0,
                'count'  => $issuedSerialCount,
            ];
        }

        // vehicle ledger sync
        $vehicle = TVehicle::lockForUpdate()->find($job->vehicle_id);

        if ($vehicle && in_array(strtolower((string) $vehicle->status), ['active', 'maintenance'], true)) {
            $vehicleLedgerSync->syncVehicleLedgerCost($vehicle);
        }

        DB::commit();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TVehicleMaintenanceJobResource($job->fresh()),
            'request_status_updated' => $requestUpdated,
            'stock_posting' => $result,
            'serial_issue'  => $serialIssueResult,
        ], 200);

    } catch (ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'message' => 'Status validation failed',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Status update failed', 500);
    }
}

    public function lastTenPartHistory(Request $request)
{
    $v = Validator::make($request->all(), [
        'vehicle_id' => 'nullable|integer|exists:t_vehicles,id',
        'sector_id'  => 'nullable|integer|exists:sectors,id',
        'part_id'    => 'required|integer|exists:products,id',
    ]);

    if ($v->fails()) {
        return response()->json([
            'status'  => false,
            'message' => 'Validation error',
            'errors'  => $v->errors(),
        ], 422);
    }

    $vehicleId = $request->vehicle_id;
    $sectorId  = $request->sector_id;
    $partId    = $request->part_id;

    if (!$vehicleId && !$sectorId) {
        return response()->json([
            'status'  => false,
            'message' => 'vehicle_id or sector_id at least one is required.',
        ], 422);
    }

    $q = TVehicleMaintenancePart::query()
        ->with([
            'job:id,vehicle_id,sector_id,job_no,job_title,job_date,maintenanceOdometer,status',
            'job.vehicle:id,tVehicleNo',
            'job.sector:id,name',
        ])
        ->where('part_id', $partId)
        ->whereHas('job', function ($jq) use ($vehicleId, $sectorId) {
            $jq->where('status', 'completed');
            if ($vehicleId) {
                $jq->where('vehicle_id', $vehicleId);
            }

            if ($sectorId) {
                $jq->where('sector_id', $sectorId);
            }
        });

    $rows = $q->select([
            'id',
            'maintenance_job_id',
            'part_id',
            'part_name',
            'part_type',
            'unit',
            'quantity',
            'batch_no',
            'unit_price',
            'total_price',
            'source',
            'remarks',
            'created_at',
        ])
        ->orderByDesc('id')
        ->limit(10)
        ->get();

    return response()->json([
        'status'  => true,
        'message' => 'Last 10 maintenance part history',
        'data'    => TVehicleMaintenancePartLastTenResource::collection($rows),
    ], 200);
    }



    ///helper
    private function normalizeArrayValue($value): array
    {
        if ($value === null || $value === '') {
            return [];
        }

        if (is_array($value)) {
            return collect($value)
                ->filter(fn ($v) => $v !== null && $v !== '')
                ->values()
                ->all();
        }

        $decoded = json_decode($value, true);

        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            return collect($decoded)
                ->filter(fn ($v) => $v !== null && $v !== '')
                ->values()
                ->all();
        }

        if (is_string($value) && str_contains($value, ',')) {
            return collect(explode(',', $value))
                ->map(fn ($v) => trim($v))
                ->filter(fn ($v) => $v !== '')
                ->values()
                ->all();
        }

        return [$value];
    }

    private function isSerialProduct(int $productId): bool
    {
        return (bool) Product::where('id', $productId)->value('sn');
    }

    private function resolveSerialNosForDetail(array $detail, int $sectorId): array
    {
        $productId = (int) ($detail['part_id'] ?? 0);
        $qty       = (float) ($detail['quantity'] ?? 0);

        if ($productId <= 0 || $qty <= 0) {
            return [];
        }

        if (!$this->isSerialProduct($productId)) {
            return [];
        }

        if (floor($qty) != $qty) {
            throw ValidationException::withMessages([
                'serial_no' => "Serial product quantity must be integer for product ID {$productId}.",
            ]);
        }

        $requiredQty = (int) $qty;

        /*
        |--------------------------------------------------------------------------
        | First priority: direct serial_no array
        |--------------------------------------------------------------------------
        */
        $serialNos = $this->normalizeArrayValue($detail['serial_no'] ?? []);

        /*
        |--------------------------------------------------------------------------
        | Second priority: serialList theke maintenanceMode true gula
        |--------------------------------------------------------------------------
        */
        if (empty($serialNos)) {
            $serialList = $detail['serialList'] ?? [];

            if (!is_array($serialList)) {
                $serialList = [];
            }

            $serialNos = collect($serialList)
                ->filter(function ($s) {
                    return filter_var($s['maintenanceMode'] ?? false, FILTER_VALIDATE_BOOLEAN);
                })
                ->pluck('serial_no')
                ->filter()
                ->unique()
                ->values()
                ->all();
        }

        if (empty($serialNos)) {
            throw ValidationException::withMessages([
                'serial_no' => "Serial product hole maintenanceMode true serial select korte hobe for product ID {$productId}.",
            ]);
        }

        if (count($serialNos) !== $requiredQty) {
            throw ValidationException::withMessages([
                'serial_no' => "Serial count must match quantity for product ID {$productId}. Required: {$requiredQty}, Selected: " . count($serialNos),
            ]);
        }

        return $serialNos;
    }

    private function prepareDetailsForSave(array $details, int $sectorId): array
    {
        $prepared = [];

        foreach ($details as $detail) {
            $productId = (int) ($detail['part_id'] ?? 0);

            $batchNos  = $this->normalizeArrayValue($detail['batch_no'] ?? []);
            $serialNos = $this->resolveSerialNosForDetail($detail, $sectorId);

            if (!empty($serialNos)) {
                $q = InventorySerial::where('product_id', $productId)
                    ->where('sector_id', $sectorId)
                    ->whereIn('serial_no', $serialNos)
                    ->where('status', 'in_stock')
                    ->lockForUpdate();

                if (!empty($batchNos)) {
                    $q->whereIn('batch_id', $batchNos);
                }

                $availableSerials = $q->pluck('serial_no')->values()->all();

                if (count($availableSerials) !== count($serialNos)) {
                    throw ValidationException::withMessages([
                        'serial_no' => "Selected serial is not available in stock for product ID {$productId}.",
                    ]);
                }
            }

            $detail['_batchNos']  = $batchNos;
            $detail['_serialNos'] = $serialNos;

            $prepared[] = $detail;
        }

        return $prepared;
    }

    private function reserveSerialsForDetail(array $detail, int $sectorId, int $vehicleId): int
    {
        $serialNos = $detail['_serialNos'] ?? [];

        if (empty($serialNos)) {
            return 0;
        }

        $productId = (int) ($detail['part_id'] ?? 0);
        $batchNos  = $detail['_batchNos'] ?? $this->normalizeArrayValue($detail['batch_no'] ?? []);

        $q = InventorySerial::where('product_id', $productId)
            ->where('sector_id', $sectorId)
            ->whereIn('serial_no', $serialNos)
            ->where('status', 'in_stock');

        if (!empty($batchNos)) {
            $q->whereIn('batch_id', $batchNos);
        }

        $updatedSerialCount = $q->update([
            'status'            => 'reserved',
            'issued_vehicle_id' => $vehicleId,
            'activation_date'   => null,
            'updated_at'        => now(),
        ]);

        if ($updatedSerialCount !== count($serialNos)) {
            throw ValidationException::withMessages([
                'serial_no' => "Serial reserve failed for product ID {$productId}. Expected: " . count($serialNos) . ", Updated: {$updatedSerialCount}.",
            ]);
        }

        return $updatedSerialCount;
    }

    private function releaseOldReservedSerials(TVehicleMaintenanceJob $mJob): void
    {
        foreach ($mJob->details as $oldPart) {
            $batchNos = $this->normalizeArrayValue($oldPart->batch_no ?? []);

            $q = InventorySerial::where('product_id', $oldPart->part_id)
                ->where('sector_id', $mJob->sector_id)
                ->where('issued_vehicle_id', $mJob->vehicle_id)
                ->where('status', 'reserved');

            if (!empty($batchNos)) {
                $q->whereIn('batch_id', $batchNos);
            }

            $q->update([
                'status'            => 'in_stock',
                'issued_vehicle_id' => null,
                'activation_date'   => null,
                'updated_at'        => now(),
            ]);
        }
    }

    //movements related api
    public function getVehicleWiseLastSixMonthJobs(Request $request)
{
    $vehicleId = (int) $request->input('vehicle_id');

    if ($vehicleId <= 0) {
        return response()->json([
            'success' => false,
            'message' => 'vehicle_id is required.',
            'data' => [],
        ], 422);
    }

    $rows = TVehicleMaintenanceJob::query()
        ->with([
            // 'issueType:id,code,name',
            'employee:id,employeeId,employeeName',
        ])
        ->where('vehicle_id', $vehicleId)
        ->where('status', 'completed')
        ->whereDate('job_date', '>=', now()->subMonths(6)->toDateString())
        ->whereNull('deleted_at')
        ->orderByDesc('job_date')
        ->orderByDesc('id')
        ->get()
        ->map(function ($job) {
            $issueTypes = $this->getIssueTypes($job->issue_type);
            return [

                'id' => $job->id,
                'job_no' => $job->job_no,
                'job_title' => $job->job_title,
                'job_date' => $job->job_date?->format('Y-m-d'),
                'vehicle_id' => $job->vehicle_id,
                'sector_id' => $job->sector_id,
                'mechanic_id' => $job->mechanic_id,
                'issue_type' => $job->issue_type,
                //'issue_type_name' => $job->issueType?->name,
                'issue_type_name' => $issueTypes->pluck('name')->implode(', '),
                'mechanic_name' => $job->employee?->employeeName,
                'status' => $job->status,

                'label' => trim(
                    ($job->job_no ? $job->job_no . ' - ' : '') .
                    ($job->job_title ?? 'Maintenance Job') .
                    ($job->job_date ? ' - ' . $job->job_date->format('Y-m-d') : '')
                ),
            ];
        })
        ->values();

    return response()->json([
        'success' => true,
        'message' => 'Vehicle wise last 6 months maintenance jobs loaded.',
        'data' => $rows,
    ]);
}

public function getMovementAutoFillFromMaintenanceJob($id)
{
    $job = TVehicleMaintenanceJob::query()
        ->with([
            'vehicle:id,tVehicleNo,numberPlate',
            // 'issueType:id,code,name',
            'employee:id,employeeId,employeeName',
            'sector:id,name',

            // details relations
            'details.product:id,productName,shortName,sizeOrWeight,unitId',
            'details.product.unit:id,name',
            'details.subCategory:id,subCategoryName',
            'details.childCategory:id,childCategoryName',
        ])
        ->whereNull('deleted_at')
        ->findOrFail($id);

    $details = $job->details
        ->filter(function ($d) {
            return (float) ($d->quantity ?? 0) > 0;
        })
        ->map(function ($d) {
            $qty = (float) ($d->quantity ?? 0);
            $unitPrice = (float) ($d->unit_price ?? 0);

            return [
                'maintenance_part_id' => $d->id,

                'part_id'    => $d->part_id,
                'product_id' => $d->part_id,

                'part_name' => $d->part_name ?? $d->product?->productName,
                'part_type' => $d->part_type,

                'unit' => $d->unit ?? $d->product?->unit?->name,

                'quantity' => $qty,
                'qty'      => $qty,

                /*
                |--------------------------------------------------------------------------
                | rQty movement table-er jonno
                |--------------------------------------------------------------------------
                | Maintenance part table-e rQty nai, tai default 0 pathacchi.
                | Frontend return qty input dibe, submit hole movement_details.rQty save hobe.
                */
                'rQty' => 0,

                'unit_price' => $unitPrice,
                'unit_cost'  => $unitPrice,

                'total_price' => (float) (($qty * $unitPrice)),
                'total_cost'  => (float) (($qty * $unitPrice)),

                'batch_no'  => $d->batch_no ?? [],
                'serial_no' => [],

                'remarks' => $d->remarks ?? '',
                'source'  => $d->source ?? 'maintenance',

                'subCategoryId'   => $d->subCategoryId,
                'childCategoryId' => $d->childCategoryId,

                'subCategory' => [
                    'id' => $d->subCategory?->id,
                    'subCategoryName' => $d->subCategory?->subCategoryName,
                ],

                'childCategory' => [
                    'id' => $d->childCategory?->id,
                    'childCategoryName' => $d->childCategory?->childCategoryName,
                ],
            ];
        })
        ->values();

    $productType = $details
        ->pluck('childCategoryId')
        ->filter(fn ($id) => $id !== null && $id !== '' && (int) $id > 0)
        ->map(fn ($id) => (int) $id)
        ->unique()
        ->values()
        ->all();

        $issueTypes = $this->getIssueTypes($job->issue_type);

    return response()->json([
        'success' => true,
        'message' => 'Maintenance job movement auto fill data loaded.',
        'data' => [
            'id' => $job->id,
            'job_no' => $job->job_no,
            'job_title' => $job->job_title,
            'job_date' => $job->job_date?->format('Y-m-d'),

            'company_id' => $job->company_id,
            'sector_id' => $job->sector_id,
            'vehicle_id' => $job->vehicle_id,
            'mechanic_id' => $job->mechanic_id,
            'issue_type' => $job->issue_type,

            'vehicle' => [
                'id' => $job->vehicle?->id,
                'tVehicleNo' => $job->vehicle?->tVehicleNo,
                'numberPlate' => $job->vehicle?->numberPlate,
            ],

            'sector' => [
                'id' => $job->sector?->id,
                'name' => $job->sector?->name,
            ],

            'mechanic' => [
                'id' => $job->employee?->id,
                'employeeId' => $job->employee?->employeeId,
                'employeeName' => $job->employee?->employeeName,
            ],

            // 'issueType' => [
            //     'id' => $job->issueType?->id,
            //     'code' => $job->issueType?->code,
            //     'name' => $job->issueType?->name,
            // ],
            'issueType' => $issueTypes,
            'issueTypeName' => $issueTypes->pluck('name')->implode(', '),

            'productType' => $productType,
            'details' => $details,
        ],
    ]);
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

//
public function getVehicleIssueSummary(Request $request)
{
    $request->validate([
        'vehicleId' => 'required|integer|min:1',
        'vehicleNo' => 'nullable|string',
    ]);

    try {

        $url = 'https://scm.ciphercall.dev/api/v2/public/vehicle-issues';

        $response = Http::acceptJson()
            ->connectTimeout(10)
            ->timeout(30)
            ->get($url, [
                'vehicleId' => $request->vehicleId,
                'vehicleNo' => $request->vehicleNo,
            ]);

        if (!$response->successful()) {
            return response()->json([
                'message' => 'Failed to fetch vehicle issue data from SCM.',
                'data' => null,
                'upstreamStatus' => $response->status(),
            ], 502);
        }

        $data = $response->json();

        if (!is_array($data) || !isset($data['data'])) {
            return response()->json([
                'message' => 'Invalid response received from SCM.',
                'data' => null,
            ], 502);
        }

        return response()->json($data, 200);

    } catch (\Throwable $e) {
        return \App\Support\ApiError::from(
            $e,
            'REQUEST_FAILED',
            'An error occurred while fetching vehicle issue data from SCM.',
            500
        );
    }
}

public function getVehicleIssueDetails(Request $request)
{
    $request->validate([
        'vehicleId' => 'required|integer|min:1',
        'vehicleNo' => 'nullable|string',
    ]);

    try {

        $url = 'https://scm.ciphercall.dev/api/v2/public/vehicle-issues/details';

        $response = Http::acceptJson()
            ->connectTimeout(10)
            ->timeout(30)
            ->get($url, [
                'vehicleId' => $request->vehicleId,
                'vehicleNo' => $request->vehicleNo,
            ]);

        if (!$response->successful()) {
            return response()->json([
                'message' => 'Failed to fetch vehicle issue details from SCM.',
                'data' => null,
                'upstreamStatus' => $response->status(),
            ], 502);
        }

        $data = $response->json();

        if (!is_array($data) || !isset($data['data'])) {
            return response()->json([
                'message' => 'Invalid response received from SCM.',
                'data' => null,
            ], 502);
        }

        return response()->json($data, 200);

    } catch (\Throwable $e) {
        return \App\Support\ApiError::from(
            $e,
            'REQUEST_FAILED',
            'An error occurred while fetching vehicle issue details from SCM.',
            500
        );
    }
}

}