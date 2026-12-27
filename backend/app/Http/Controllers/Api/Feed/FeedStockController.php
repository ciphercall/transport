<?php

namespace App\Http\Controllers\Api\Feed;

use App\Http\Controllers\Controller;
use App\Http\Resources\Feed\FeedStockResource;
use App\Models\FeedStock;
use App\Models\Product;
use App\Services\FeedStockService;
use Illuminate\Http\Request;
use Carbon\Carbon;
use App\Traits\SectorFilter;
use Illuminate\Support\Facades\DB;

class FeedStockController extends Controller
{
    use SectorFilter;

    protected $feedStockService;

    public function __construct(FeedStockService $feedStockService)
    {
        $this->feedStockService = $feedStockService;
    }


    public function index000(Request $request)
    {
        $startDate       = $request->startDate ?? null;
        $endDate         = $request->endDate ?? null;
        $sectorId        = $request->sectorId ?? null;
        $productId       = $request->productId ?? null;
        $childCategoryId = $request->childCategoryId ?? null;

        $serial_no = $request->serial_no ?? null;
        $status    = $request->status ?? 'in_stock'; // default

        // Base query
        $query = FeedStock::query();

        //  Apply sector permission filter (custom logic)
        $userId  = auth()->id();
        $canPass = $this->adminFilter($userId);

        if ($sectorId) {
            // If sector is explicitly requested, validate access
            if (!$canPass) {
                $allowedSectors = \App\Models\UserManagesSectors::where('userId', $userId)
                    ->pluck('sectorId')->toArray();

                if (!in_array($sectorId, $allowedSectors)) {
                    return response()->json(['message' => 'Unauthorized access to this sector'], 403);
                }
            }
            $query->where('feed_stocks.sectorId', $sectorId);
        } elseif (!$canPass) {
            // No sector requested: apply sector filter for non-admins
            $sectorIds = \App\Models\UserManagesSectors::where('userId', $userId)
                ->pluck('sectorId')->toArray();

            if (empty($sectorIds)) {
                return response()->json(['message' => 'No assigned sectors.'], 403);
            }

            $query->whereIn('feed_stocks.sectorId', $sectorIds);
        }

        // Date range (feed_stocks.trDate)
        if ($startDate && $endDate) {
            $query->whereBetween('feed_stocks.trDate', [$startDate, $endDate]);
        }

        // Product filter
        if ($productId) {
            $query->where('feed_stocks.productId', $productId);
        }

        // Child category filter
        $productIds = null;
        if ($childCategoryId) {
            $productIds = Product::where('childCategoryId', $childCategoryId)->pluck('id');
            $query->whereIn('feed_stocks.productId', $productIds);
        }

        //  Serial filter (NO JOIN -> whereExists)
        // stock only => whereNull(issued_vehicle_id)
        if ($serial_no || $status) {
            $query->whereExists(function ($q) use ($serial_no, $status) {
                $q->select(DB::raw(1))
                    ->from('inventory_serials')
                    ->whereColumn('inventory_serials.product_id', 'feed_stocks.productId')
                    ->whereColumn('inventory_serials.sector_id', 'feed_stocks.sectorId')
                    ->whereNull('inventory_serials.issued_vehicle_id'); // stock only

                if ($serial_no) {
                    $q->where('inventory_serials.serial_no', 'ILIKE', "%{$serial_no}%");
                }
                if ($status) {
                    $q->where('inventory_serials.status', $status);
                }
            });
        }

        // Join product, sector, category, sub_category, child_category
        $query->leftJoin('products', 'feed_stocks.productId', '=', 'products.id')
            ->leftJoin('sectors', 'feed_stocks.sectorId', '=', 'sectors.id')
            ->leftJoin('categories', 'feed_stocks.categoryId', '=', 'categories.id')
            ->leftJoin('sub_categories', 'feed_stocks.subCategoryId', '=', 'sub_categories.id')
            ->leftJoin('child_categories', 'feed_stocks.childCategoryId', '=', 'child_categories.id');

        $query->select(
                'feed_stocks.*',
                'products.productName as product_name',
                'products.sizeOrWeight as sizeOrWeight',
                'sectors.name as sector_name',
                'categories.name as category_name',
                'sub_categories.subCategoryName as sub_category_name',
                'child_categories.childCategoryName as child_category_name'
            )
            ->orderBy('feed_stocks.sectorId')
            ->orderByDesc('feed_stocks.trDate');

        $feed_stocks = $query->get();

        //  SERIAL AGGREGATE (for Card "Serial Nos" column)
        $serialAgg = DB::table('inventory_serials')
            ->select(
                'sector_id',
                'product_id',
                DB::raw('COUNT(*)::int as serial_total'),
                DB::raw('json_agg(serial_no ORDER BY serial_no) as serial_nos')
            )
            ->whereNull('issued_vehicle_id') // stock only
            ->when($sectorId, fn($q) => $q->where('sector_id', $sectorId))
            ->when($productId, fn($q) => $q->where('product_id', $productId))
            ->when(($productIds && count($productIds)), fn($q) => $q->whereIn('product_id', $productIds))
            ->when($serial_no, fn($q) => $q->where('serial_no', 'ILIKE', "%{$serial_no}%"))
            ->when($status, fn($q) => $q->where('status', $status))
            ->groupBy('sector_id', 'product_id')
            ->get();

        $serialMap = [];
        foreach ($serialAgg as $r) {
            $serialMap[$r->sector_id . '-' . $r->product_id] = [
                'serialTotal' => (int) $r->serial_total,
                'serialGroups' => [[
                    'vehicleNo'   => null,
                    'serialCount' => (int) $r->serial_total,
                    'serialNos'   => json_decode($r->serial_nos, true) ?? [],
                ]],
            ];
        }

        // Transform
        $transformedEggStocks = $feed_stocks->map(function ($stock) use ($serialMap) {

            $openingBalance = $this->feedStockService->getFeedOpeningBalance(
                $stock->sectorId,
                $stock->productId,
                $stock->trDate
            );

            $bagCount = ($stock->sizeOrWeight > 0) ? ($stock->closing / $stock->sizeOrWeight) : 0;

            $key = $stock->sectorId . '-' . $stock->productId;
            $serialInfo = $serialMap[$key] ?? ['serialTotal' => 0, 'serialGroups' => []];

            return [
                'id' => $stock->id,
                'sectorId' => $stock->sectorId,
                'sectorName' => $stock->sector_name,
                'productId' => $stock->productId,
                'productName' => $stock->product_name,
                'sizeOrWeight' => $stock->sizeOrWeight,
                'trDate' => $stock->trDate,
                'openingBalance' => $openingBalance,
                'closingBalance' => $stock->closing,
                'bag' => round($bagCount, 2),
                'lockQty' => $stock->lockQty,
                'receiveQty' => $stock->receiveQty,
                'issueQty' => $stock->issueQty,
                'unitCost' => $stock->unitCost,
                'batchNo' => $stock->batchNo,
                'expDate' => $stock->expDate,
                'gross_unit_price' => $stock->gross_unit_price,
                'categoryId' => $stock->categoryId,
                'categoryName' => $stock->category_name,
                'subCategoryId' => $stock->subCategoryId,
                'subCategoryName' => $stock->sub_category_name,
                'childCategoryId' => $stock->childCategoryId,
                'childCategoryName' => $stock->child_category_name,

                // NEW: React Card "Serial Nos" for column
                'serialTotal'  => $serialInfo['serialTotal'],
                'serialGroups' => $serialInfo['serialGroups'],
            ];
        });

        return response()->json([
            'message' => 'Success!',
            'data'    => $transformedEggStocks
        ], 200);
    }

    public function index001(Request $request)
    {
        $startDate       = $request->startDate ?? null;
        $endDate         = $request->endDate ?? null;
        $sectorId        = $request->sectorId ?? null;
        $productId       = $request->productId ?? null;
        $childCategoryId = $request->childCategoryId ?? null;

        $serial_no = $request->serial_no ?? null;
        $status    = $request->status ?? 'in_stock'; // default

        // Base query
        $query = FeedStock::query();

        //  Apply sector permission filter (custom logic)
        $userId  = auth()->id();
        $canPass = $this->adminFilter($userId);

        if ($sectorId) {
            // If sector is explicitly requested, validate access
            if (!$canPass) {
                $allowedSectors = \App\Models\UserManagesSectors::where('userId', $userId)
                    ->pluck('sectorId')->toArray();

                if (!in_array($sectorId, $allowedSectors)) {
                    return response()->json(['message' => 'Unauthorized access to this sector'], 403);
                }
            }
            $query->where('feed_stocks.sectorId', $sectorId);
        } elseif (!$canPass) {
            // No sector requested: apply sector filter for non-admins
            $sectorIds = \App\Models\UserManagesSectors::where('userId', $userId)
                ->pluck('sectorId')->toArray();

            if (empty($sectorIds)) {
                return response()->json(['message' => 'No assigned sectors.'], 403);
            }

            $query->whereIn('feed_stocks.sectorId', $sectorIds);
        }

        // Date range (feed_stocks.trDate)
        if ($startDate && $endDate) {
            $query->whereBetween('feed_stocks.trDate', [$startDate, $endDate]);
        }

        // Product filter
        if ($productId) {
            $query->where('feed_stocks.productId', $productId);
        }

        // Child category filter
        $productIds = null;
        if ($childCategoryId) {
            $productIds = Product::where('childCategoryId', $childCategoryId)->pluck('id');
            $query->whereIn('feed_stocks.productId', $productIds);
        }

        //  Serial filter (NO JOIN -> whereExists)
        // stock only => whereNull(issued_vehicle_id)
        if ($serial_no || $status) {
            $query->whereExists(function ($q) use ($serial_no, $status) {
                $q->select(DB::raw(1))
                    ->from('inventory_serials')
                    ->whereColumn('inventory_serials.product_id', 'feed_stocks.productId')
                    ->whereColumn('inventory_serials.sector_id', 'feed_stocks.sectorId')
                    ->whereNull('inventory_serials.issued_vehicle_id'); // stock only

                if ($serial_no) {
                    $q->where('inventory_serials.serial_no', 'ILIKE', "%{$serial_no}%");
                }
                if ($status) {
                    $q->where('inventory_serials.status', $status);
                }
            });
        }

        // Join product, sector, category, sub_category, child_category
        $query->leftJoin('products', 'feed_stocks.productId', '=', 'products.id')
            ->leftJoin('sectors', 'feed_stocks.sectorId', '=', 'sectors.id')
            ->leftJoin('categories', 'feed_stocks.categoryId', '=', 'categories.id')
            ->leftJoin('sub_categories', 'feed_stocks.subCategoryId', '=', 'sub_categories.id')
            ->leftJoin('child_categories', 'feed_stocks.childCategoryId', '=', 'child_categories.id');

        $query->select(
                'feed_stocks.*',
                'products.productName as product_name',
                'products.sizeOrWeight as sizeOrWeight',
                'sectors.name as sector_name',
                'categories.name as category_name',
                'sub_categories.subCategoryName as sub_category_name',
                'child_categories.childCategoryName as child_category_name'
            )
            ->orderBy('feed_stocks.sectorId')
            ->orderByDesc('feed_stocks.trDate')
            ->orderByDesc('feed_stocks.id');

        $feed_stocks = $query->get();

        //  SERIAL AGGREGATE (for Card "Serial Nos" column)
        $serialAgg = DB::table('inventory_serials')
            ->select(
                'sector_id',
                'product_id',
                DB::raw('COUNT(*)::int as serial_total'),
                DB::raw('json_agg(serial_no ORDER BY serial_no) as serial_nos')
            )
            ->whereNull('issued_vehicle_id') // stock only
            ->when($sectorId, fn($q) => $q->where('sector_id', $sectorId))
            ->when($productId, fn($q) => $q->where('product_id', $productId))
            ->when(($productIds && count($productIds)), fn($q) => $q->whereIn('product_id', $productIds))
            ->when($serial_no, fn($q) => $q->where('serial_no', 'ILIKE', "%{$serial_no}%"))
            ->when($status, fn($q) => $q->where('status', $status))
            ->groupBy('sector_id', 'product_id')
            ->get();

        $serialMap = [];
        foreach ($serialAgg as $r) {
            $serialMap[$r->sector_id . '-' . $r->product_id] = [
                'serialTotal' => (int) $r->serial_total,
                'serialGroups' => [[
                    'vehicleNo'   => null,
                    'serialCount' => (int) $r->serial_total,
                    'serialNos'   => json_decode($r->serial_nos, true) ?? [],
                ]],
            ];
        }

        // Transform
        $transformedEggStocks = $feed_stocks->map(function ($stock) use ($serialMap) {

            $openingBalance = $this->feedStockService->getFeedOpeningBalance(
                $stock->sectorId,
                $stock->productId,
                $stock->trDate
            );

            $bagCount = ($stock->sizeOrWeight > 0) ? ($stock->closing / $stock->sizeOrWeight) : 0;

            $key = $stock->sectorId . '-' . $stock->productId;
            $serialInfo = $serialMap[$key] ?? ['serialTotal' => 0, 'serialGroups' => []];

            return [
                'id' => $stock->id,
                'sectorId' => $stock->sectorId,
                'sectorName' => $stock->sector_name,
                'productId' => $stock->productId,
                'productName' => $stock->product_name,
                'sizeOrWeight' => $stock->sizeOrWeight,
                'trDate' => $stock->trDate,
                'openingBalance' => $openingBalance,
                'closingBalance' => $stock->closing,
                'bag' => round($bagCount, 2),
                'lockQty' => $stock->lockQty,
                'receiveQty' => $stock->receiveQty,
                'issueQty' => $stock->issueQty,
                'unitCost' => $stock->unitCost,
                'batchNo' => $stock->batchNo,
                'expDate' => $stock->expDate,
                'gross_unit_price' => $stock->gross_unit_price,
                'categoryId' => $stock->categoryId,
                'categoryName' => $stock->category_name,
                'subCategoryId' => $stock->subCategoryId,
                'subCategoryName' => $stock->sub_category_name,
                'childCategoryId' => $stock->childCategoryId,
                'childCategoryName' => $stock->child_category_name,

                // NEW: React Card "Serial Nos" for column
                'serialTotal'  => $serialInfo['serialTotal'],
                'serialGroups' => $serialInfo['serialGroups'],
            ];
        });

        return response()->json([
            'message' => 'Success!',
            'data'    => $transformedEggStocks
        ], 200);
    }


    public function index(Request $request)
    {
        $startDate       = $request->startDate ?? null;
        $endDate         = $request->endDate ?? null;
        $sectorId        = $request->sectorId ?? null;
        $productId       = $request->productId ?? null;
        $childCategoryId = $request->childCategoryId ?? null;

        $serial_no = trim((string) $request->input('serial_no', ''));
        $serial_no = $serial_no !== '' ? $serial_no : null;

        $status = trim((string) $request->input('status', ''));
        $status = $status !== '' ? $status : null;

        // Base query
        $query = FeedStock::query();

        //  Apply sector permission filter (custom logic)
        $userId  = auth()->id();
        $canPass = $this->adminFilter($userId);

        if ($sectorId) {
            // If sector is explicitly requested, validate access
            if (!$canPass) {
                $allowedSectors = \App\Models\UserManagesSectors::where('userId', $userId)
                    ->pluck('sectorId')->toArray();

                if (!in_array($sectorId, $allowedSectors)) {
                    return response()->json(['message' => 'Unauthorized access to this sector'], 403);
                }
            }
            $query->where('feed_stocks.sectorId', $sectorId);
        } elseif (!$canPass) {
            // No sector requested: apply sector filter for non-admins
            $sectorIds = \App\Models\UserManagesSectors::where('userId', $userId)
                ->pluck('sectorId')->toArray();

            if (empty($sectorIds)) {
                return response()->json(['message' => 'No assigned sectors.'], 403);
            }

            $query->whereIn('feed_stocks.sectorId', $sectorIds);
        }

        // Date range (feed_stocks.trDate)
        if ($startDate && $endDate) {
            $query->whereBetween('feed_stocks.trDate', [$startDate, $endDate]);
        }

        // Product filter
        if ($productId) {
            $query->where('feed_stocks.productId', $productId);
        }

        // Child category filter
        $productIds = null;
        if ($childCategoryId) {
            $productIds = Product::where('childCategoryId', $childCategoryId)->pluck('id');
            $query->whereIn('feed_stocks.productId', $productIds);
        }

        //  Serial filter (NO JOIN -> whereExists)
        // stock only => whereNull(issued_vehicle_id)
        if ($serial_no) {
            $query->whereExists(function ($q) use ($serial_no) {
                $q->select(DB::raw(1))
                    ->from('inventory_serials')
                    ->whereColumn('inventory_serials.product_id', 'feed_stocks.productId')
                    ->whereColumn('inventory_serials.sector_id', 'feed_stocks.sectorId')
                    ->where('inventory_serials.serial_no', 'ILIKE', "%{$serial_no}%");
            });
        }

        // Join product, sector, category, sub_category, child_category
        $query->leftJoin('products', 'feed_stocks.productId', '=', 'products.id')
            ->leftJoin('sectors', 'feed_stocks.sectorId', '=', 'sectors.id')
            ->leftJoin('categories', 'feed_stocks.categoryId', '=', 'categories.id')
            ->leftJoin('sub_categories', 'feed_stocks.subCategoryId', '=', 'sub_categories.id')
            ->leftJoin('child_categories', 'feed_stocks.childCategoryId', '=', 'child_categories.id')
            ->leftJoin('sector_wise_closing_stocks as swcs', function ($join) {
                $join->on('swcs.productId', '=', 'feed_stocks.productId')
                    ->on('swcs.sectorId', '=', 'feed_stocks.sectorId');
            });

        $query->select(
                'feed_stocks.*',
                'products.productName as product_name',
                'products.sizeOrWeight as sizeOrWeight',
                'sectors.name as sector_name',
                'categories.name as category_name',
                'sub_categories.subCategoryName as sub_category_name',
                'child_categories.childCategoryName as child_category_name',


                'swcs.id as sector_wise_closing_stock_id',
                'swcs.stockId as swcs_stockId',
                'swcs.batchCount as swcs_batchCount',
                'swcs.totalBalanceQty as swcs_totalBalanceQty',
                'swcs.avgPrice as swcs_avgPrice',
                'swcs.totalPrice as swcs_totalPrice'
            )
            ->orderBy('feed_stocks.sectorId')
            ->orderByDesc('feed_stocks.trDate')
            ->orderByDesc('feed_stocks.id');

        $feed_stocks = $query->get();

        //  SERIAL AGGREGATE (for Card "Serial Nos" column)
        $serialAgg = DB::table('inventory_serials')
            ->select(
                'sector_id',
                'product_id',
                DB::raw('COUNT(*)::int as serial_total'),
                DB::raw('json_agg(serial_no ORDER BY serial_no) as serial_nos')
            )
            // ->whereNull('issued_vehicle_id') // stock only
            ->when($sectorId, fn($q) => $q->where('sector_id', $sectorId))
            ->when($productId, fn($q) => $q->where('product_id', $productId))
            ->when(($productIds && count($productIds)), fn($q) => $q->whereIn('product_id', $productIds))
            ->when($serial_no, fn($q) => $q->where('serial_no', 'ILIKE', "%{$serial_no}%"))
            ->when($status, fn($q) => $q->where('status', $status))
            ->groupBy('sector_id', 'product_id')
            ->get();

        $serialMap = [];
        foreach ($serialAgg as $r) {
            $serialMap[$r->sector_id . '-' . $r->product_id] = [
                'serialTotal' => (int) $r->serial_total,
                'serialGroups' => [[
                    'vehicleNo'   => null,
                    'serialCount' => (int) $r->serial_total,
                    'serialNos'   => json_decode($r->serial_nos, true) ?? [],
                ]],
            ];
        }

        // Transform
        $transformedEggStocks = $feed_stocks->map(function ($stock) use ($serialMap) {

            $openingBalance = $this->feedStockService->getFeedOpeningBalance(
                $stock->sectorId,
                $stock->productId,
                $stock->trDate
            );

            $bagCount = ($stock->sizeOrWeight > 0) ? ($stock->closing / $stock->sizeOrWeight) : 0;

            $key = $stock->sectorId . '-' . $stock->productId;
            $serialInfo = $serialMap[$key] ?? ['serialTotal' => 0, 'serialGroups' => []];

            return [
                'id' => $stock->id,
                'sectorId' => $stock->sectorId,
                'sectorName' => $stock->sector_name,
                'productId' => $stock->productId,
                'productName' => $stock->product_name,
                'sizeOrWeight' => $stock->sizeOrWeight,
                'trDate' => $stock->trDate,
                'openingBalance' => $openingBalance,
                'closingBalance' => $stock->closing,
                'bag' => round($bagCount, 2),
                'lockQty' => $stock->lockQty,
                'receiveQty' => $stock->receiveQty,
                'issueQty' => $stock->issueQty,
                'unitCost' => $stock->unitCost,
                'batchNo' => $stock->batchNo,
                'expDate' => $stock->expDate,
                'gross_unit_price' => $stock->gross_unit_price,
                'categoryId' => $stock->categoryId,
                'categoryName' => $stock->category_name,
                'subCategoryId' => $stock->subCategoryId,
                'subCategoryName' => $stock->sub_category_name,
                'childCategoryId' => $stock->childCategoryId,
                'childCategoryName' => $stock->child_category_name,

                // NEW: React Card "Serial Nos" for column
                'serialTotal'  => $serialInfo['serialTotal'],
                'serialGroups' => $serialInfo['serialGroups'],

                'sectorWiseClosingStock' => [
                    'id' => $stock->sector_wise_closing_stock_id,
                    'stockId' => $stock->swcs_stockId,
                    'batchCount' => (int) ($stock->swcs_batchCount ?? 0),
                    'totalBalanceQty' => (float) ($stock->swcs_totalBalanceQty ?? 0),
                    'avgPrice' => (float) ($stock->swcs_avgPrice ?? 0),
                    'totalPrice' => (float) ($stock->swcs_totalPrice ?? 0),
                ],
            ];
        });

        return response()->json([
            'message' => 'Success!',
            'data'    => $transformedEggStocks
        ], 200);
    }

    public function getFeedStock(Request $request)
    {
        $data = $this->feedStockService->getFeedData($request);

        if ($data->isEmpty()) {
            return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
        }

        $transformedData = FeedStockResource::collection($data);

        return response()->json([
            'message' => 'Success',
            'data' => $transformedData
        ], 200);
    }

    public function getFeedProductStocksByChildCategory(Request $request)
    {
            // Validate the request parameters
            $request->validate([
                'sectorId' => 'required|integer',
                'childCategoryId' => 'required|integer',
            ]);

            $sectorId = $request->sectorId;
            $childCategoryId = $request->childCategoryId;

            // Call the service to get the data
            $stockData = $this->feedStockService->getFeedLatestProductStocksByChildCategory($sectorId, $childCategoryId);

            return response()->json([
                'status' => 'success',
                'data' => $stockData
            ], 200);
    }

    public function store(Request $request)
    {
        //
    }


    public function show(string $id)
    {
        //
    }


    public function update(Request $request, string $id)
    {
        //
    }


    public function destroy(string $id)
    {
        //
    }
}
