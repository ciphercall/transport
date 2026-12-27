<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TVehicleItemStockResource;
use App\Models\TVehicleItemStock;
use App\Services\Transport\VehicleItemStockService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TVehicleItemStockController extends Controller
{

    public function index00(Request $request, VehicleItemStockService $service)
    {
        $vehicleIds = $request->input('vehicleIds') ?: $request->input('vehicleId');

        if ($vehicleIds && !is_array($vehicleIds)) {
            $vehicleIds = explode(',', $vehicleIds);
        }

        $request->merge([
            'vehicleId' => null,
            'vehicleIds' => $vehicleIds,

            'startDate' => $request->input('startDate') ?: $request->input('start_date'),
            'endDate'   => $request->input('endDate') ?: $request->input('end_date'),
            'perPage'   => $request->input('perPage') ?: $request->input('limit'),
        ]);

        $v = Validator::make($request->all(), [
            // single
            'companyId' => 'nullable|integer',
            'vehicleId' => 'nullable|integer',
            'categoryId' => 'nullable|integer',
            'subCategoryId' => 'nullable|integer',
            'childCategoryId' => 'nullable|integer',
            'productId' => 'nullable|integer',

            // multi
            'companyIds' => 'nullable|array',
            'companyIds.*' => 'integer',
            'vehicleIds' => 'nullable|array',
            'vehicleIds.*' => 'integer',
            'categoryIds' => 'nullable|array',
            'categoryIds.*' => 'integer',
            'subCategoryIds' => 'nullable|array',
            'subCategoryIds.*' => 'integer',
            'childCategoryIds' => 'nullable|array',
            'childCategoryIds.*' => 'integer',
            'productIds' => 'nullable|array',
            'productIds.*' => 'integer',

            'usageType' => 'nullable|string|max:32',
            'usageTypes' => 'nullable|array',
            'usageTypes.*' => 'string|max:32',

            'status' => 'nullable|in:active,inactive',

            'qtyMin' => 'nullable|numeric',
            'qtyMax' => 'nullable|numeric',

            'startDate' => 'nullable|date',
            'endDate' => 'nullable|date|after_or_equal:startDate',

            'search' => 'nullable|string|max:100',

            'sortBy' => 'nullable|in:id,qty,created_at',
            'sortDir' => 'nullable|in:asc,desc',

            'perPage' => 'nullable|integer|min:1|max:200',
        ]);

        if ($v->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation error',
                'errors' => $v->errors(),
            ], 422);
        }

        $filters = $v->validated();
        $perPage = (int)($filters['perPage'] ?? 20);

            /*
        |--------------------------------------------------------------------------
        | Status Count - all filtered data wise, without status filter
        |--------------------------------------------------------------------------
        */
        $statusFilters = $filters;
        unset($statusFilters['status']);

        $totalStatus = [
            'all' => (int) $service->paginate($statusFilters, 1)->total(),
        ];

        $statuses = TVehicleItemStock::query()
            ->whereNotNull('status')
            ->distinct()
            ->pluck('status');

        foreach ($statuses as $status) {
            $countFilters = $statusFilters;
            $countFilters['status'] = $status;

            $totalStatus[$status] = (int) $service->paginate($countFilters, 1)->total();
        }

        $paginator = $service->paginate($filters, $perPage);

        $totalQty = collect($service->paginate($filters, 100000)->items())->sum('qty');

        return response()->json([
            'status' => true,
            'message' => 'Vehicle item stock list',
            'data' => [
                'rows' => TVehicleItemStockResource::collection($paginator->items()),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                    'totalStatus'  => $totalStatus,
                    'totalQty' => (float) $totalQty,
                ],
            ],
        ]);
    }

    public function index(Request $request, VehicleItemStockService $service)
    {
        $vehicleIds = $request->input('vehicleIds') ?: $request->input('vehicleId');

    if ($vehicleIds && !is_array($vehicleIds)) {
        $vehicleIds = explode(',', $vehicleIds);
    }

    /*
    |--------------------------------------------------------------------------
    | Normalize vehicleIds
    |--------------------------------------------------------------------------
    */
    if (is_array($vehicleIds)) {
        $vehicleIds = array_values(array_filter($vehicleIds, function ($id) {
            return $id !== null
                && $id !== ''
                && $id !== 'null'
                && $id !== 'undefined'
                && is_numeric($id);
        }));

        $vehicleIds = array_map('intval', $vehicleIds);
    }

    if (empty($vehicleIds)) {
        $vehicleIds = null;
    }

    /*
    |--------------------------------------------------------------------------
    | Normalize perPage / limit
    |--------------------------------------------------------------------------
    */
    $perPage = $request->input('perPage') ?: $request->input('limit') ?: 20;

    if (
        $perPage === null ||
        $perPage === '' ||
        $perPage === 'null' ||
        $perPage === 'undefined' ||
        $perPage === 'NaN' ||
        is_array($perPage) ||
        !is_numeric($perPage)
    ) {
        $perPage = 20;
    }

    $perPage = (int) $perPage;

    if ($perPage < 1) {
        $perPage = 20;
    }

    if ($perPage > 200) {
        $perPage = 200;
    }

    $request->merge([
        'vehicleId' => null,
        'vehicleIds' => $vehicleIds,

        'startDate' => $request->input('startDate') ?: $request->input('start_date'),
        'endDate'   => $request->input('endDate') ?: $request->input('end_date'),
        'perPage'   => $perPage,
    ]);

        $v = Validator::make($request->all(), [
            // single
            'companyId' => 'nullable|integer',
            'vehicleId' => 'nullable|integer',
            'categoryId' => 'nullable|integer',
            'subCategoryId' => 'nullable|integer',
            'childCategoryId' => 'nullable|integer',
            'productId' => 'nullable|integer',

            // multi
            'companyIds' => 'nullable|array',
            'companyIds.*' => 'integer',
            'vehicleIds' => 'nullable|array',
            'vehicleIds.*' => 'integer',
            'categoryIds' => 'nullable|array',
            'categoryIds.*' => 'integer',
            'subCategoryIds' => 'nullable|array',
            'subCategoryIds.*' => 'integer',
            'childCategoryIds' => 'nullable|array',
            'childCategoryIds.*' => 'integer',
            'productIds' => 'nullable|array',
            'productIds.*' => 'integer',

            'usageType' => 'nullable|string|max:32',
            'usageTypes' => 'nullable|array',
            'usageTypes.*' => 'string|max:32',

            'status' => 'nullable|in:active,inactive',

            'qtyMin' => 'nullable|numeric',
            'qtyMax' => 'nullable|numeric',

            'startDate' => 'nullable|date',
            'endDate' => 'nullable|date|after_or_equal:startDate',

            'search' => 'nullable|string|max:100',

            'sortBy' => 'nullable|in:id,qty,created_at',
            'sortDir' => 'nullable|in:asc,desc',

            'perPage' => 'nullable|integer|min:1|max:200',
        ]);

        if ($v->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation error',
                'errors' => $v->errors(),
            ], 422);
        }

        $filters = $v->validated();
        $perPage = (int)($filters['perPage'] ?? 20);

            /*
        |--------------------------------------------------------------------------
        | Status Count - all filtered data wise, without status filter
        |--------------------------------------------------------------------------
        */
        $statusFilters = $filters;
        unset($statusFilters['status']);

        $totalStatus = [
            'all' => (int) $service->paginate($statusFilters, 1)->total(),
        ];

        $statuses = TVehicleItemStock::query()
            ->whereNotNull('status')
            ->distinct()
            ->pluck('status');

        foreach ($statuses as $status) {
            $countFilters = $statusFilters;
            $countFilters['status'] = $status;

            $totalStatus[$status] = (int) $service->paginate($countFilters, 1)->total();
        }

        $paginator = $service->paginate($filters, $perPage);

        $totalQty = collect($service->paginate($filters, 100000)->items())->sum('qty');

        return response()->json([
            'status' => true,
            'message' => 'Vehicle item stock list',
            'data' => [
                'rows' => TVehicleItemStockResource::collection($paginator->items()),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                    'totalStatus'  => $totalStatus,
                    'totalQty' => (float) $totalQty,
                ],
            ],
        ]);
    }

    public function personalItems(Request $request, VehicleItemStockService $service)
{
    $v = Validator::make($request->all(), [
        'companyId' => 'nullable|integer',
        'vehicleId' => 'nullable|integer',
        'subCategoryId' => 'nullable|integer',
        'childCategoryId' => 'nullable|integer',
        'productId' => 'nullable|integer',

        'companyIds' => 'nullable|array',
        'companyIds.*' => 'integer',
        'vehicleIds' => 'nullable|array',
        'vehicleIds.*' => 'integer',
        'subCategoryIds' => 'nullable|array',
        'subCategoryIds.*' => 'integer',
        'childCategoryIds' => 'nullable|array',
        'childCategoryIds.*' => 'integer',
        'productIds' => 'nullable|array',
        'productIds.*' => 'integer',

        'usageType' => 'nullable|string|max:32',
        'usageTypes' => 'nullable|array',
        'usageTypes.*' => 'string|max:32',

        'status' => 'nullable|in:active,inactive',

        'qtyMin' => 'nullable|numeric',
        'qtyMax' => 'nullable|numeric',

        'startDate' => 'nullable|date',
        'endDate' => 'nullable|date|after_or_equal:startDate',

        'search' => 'nullable|string|max:100',

        'sortBy' => 'nullable|in:id,qty,created_at',
        'sortDir' => 'nullable|in:asc,desc',

        'perPage' => 'nullable|integer|min:1|max:200',
    ]);

    if ($v->fails()) {
        return response()->json([
            'status' => false,
            'message' => 'Validation error',
            'errors' => $v->errors(),
        ], 422);
    }

    $filters = $v->validated();
    $filters['onlyPersonalItem'] = true;

    $perPage = (int)($filters['perPage'] ?? 20);

      /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered personal item data wise, without status filter
    |--------------------------------------------------------------------------
    */
    $statusFilters = $filters;
    unset($statusFilters['status']);

    $totalStatus = [
        'all' => (int) $service->paginate($statusFilters, 1)->total(),
    ];

    $statuses = TVehicleItemStock::query()
        ->whereNotNull('status')
        ->distinct()
        ->pluck('status');

    foreach ($statuses as $status) {
        $countFilters = $statusFilters;
        $countFilters['status'] = $status;

        $totalStatus[$status] = (int) $service->paginate($countFilters, 1)->total();
    }

    $paginator = $service->paginate($filters, $perPage);

    $totalQty = collect($service->paginate($filters, 100000)->items())->sum('qty');

    return response()->json([
        'status' => true,
        'message' => 'Vehicle personal item stock list',
        'data' => [
            'rows' => TVehicleItemStockResource::collection($paginator->items()),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
                'totalStatus' => $totalStatus,
                'totalQty' => (float) $totalQty,
            ],
        ],
    ]);
}
}
