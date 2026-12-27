<?php

namespace App\Services;

use App\Models\FeedStock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
class FeedStockService
{
    /**
     * Get egg stock data based on search parameters.
     */
    public function getFeedDataOld(Request $request)
    {
        // Generate a unique cache key based on request parameters
        $cacheKey = 'feed_stock_data_' . md5(serialize($request->all()));
        $cacheDuration = now()->addMinutes(10); // Cache for 10 minutes

        return Cache::remember($cacheKey, $cacheDuration, function () use ($request) {

        // Fetch a single record to check `sizeOrWeight` //debugging
        // $data = FeedStock::select('feed_stocks.id', 'feed_stocks.productId')
        // ->with('product:id,productName,sizeOrWeight')
        // ->get();

        // dd($data->toArray());

            // Initialize the query builder
            $query = FeedStock::select('feed_stocks.id', 'feed_stocks.sectorId', 'feed_stocks.productId', 'feed_stocks.trDate', 'feed_stocks.closing','products.sizeOrWeight')
                             ->join('products', 'feed_stocks.productId', '=', 'products.id') // Join with products to access categoryId
                             ->leftJoin('categories', 'products.categoryId', '=', 'categories.id') // Left join with categories
                             ->with(['product:id,productName,sizeOrWeight,categoryId', 'sector:id,name']); // Eager load related data

            // Apply filters based on request parameters
            if ($request->has('sectorId') && $request->sectorId != null) {
                $query->where('feed_stocks.sectorId', $request->sectorId);
            }

            if ($request->has('productId') && $request->productId != null) {
                $query->where('feed_stocks.productId', $request->productId);
            }

            if ($request->has('closing') && $request->closing != null) {
                $query->where('feed_stocks.closing', $request->closing);
            }

            if ($request->has('categoryId') && $request->categoryId != null) {
                $query->where('products.categoryId', $request->categoryId); // Filter by category ID
            }

            // Check if trDate filter is provided
            if ($request->has('trDate') && $request->trDate != null) {
                // Filter by specific transaction date
                $query->whereDate('feed_stocks.trDate', $request->trDate);
            } else {
                // If no trDate filter is provided, get the latest date available
                $latestDate = FeedStock::max('trDate');
                $query->whereDate('feed_stocks.trDate', $latestDate);
            }

            // Order by date in descending order to get recent data first
            $query->orderBy('feed_stocks.trDate', 'desc');

            // Apply pagination for efficient handling of large datasets
            $perPage = $request->get('per_page', 100); // Default to 100 items per page
            //return $query->paginate($perPage);

            $data = $query->paginate($perPage);
            // **Transform to Add Bag Calculation**
            $data->getCollection()->transform(function ($item) {
                $sizeOrWeight = (float) $item->product->sizeOrWeight;
                $closing = (float) $item->closing;
                $item->bag = $sizeOrWeight > 0 ? $closing / $sizeOrWeight : 0; // Prevent division by zero
                return $item;
            });

            return $data;
        });
    }

    public function getFeedData(Request $request)
    {
        // Generate a unique cache key based on request parameters
        $cacheKey = 'feed_stock_data_' . md5(serialize($request->all()));
        $cacheDuration = now()->addMinutes(10); // Cache for 10 minutes

        return Cache::remember($cacheKey, $cacheDuration, function () use ($request) {

        // Fetch a single record to check `sizeOrWeight` //debugging
        // $data = FeedStock::select('feed_stocks.id', 'feed_stocks.productId')
        // ->with('product:id,productName,sizeOrWeight')
        // ->get();

        // dd($data->toArray());

            // Initialize the query builder
            $query = FeedStock::select('feed_stocks.id', 'feed_stocks.sectorId', 'feed_stocks.productId', 'feed_stocks.trDate', 'feed_stocks.closing', 'feed_stocks.receiveQty','feed_stocks.issueQty', 'feed_stocks.unitCost','feed_stocks.batchNo','feed_stocks.expDate','feed_stocks.gross_unit_price','products.sizeOrWeight')
                             ->join('products', 'feed_stocks.productId', '=', 'products.id') // Join with products to access categoryId
                             ->leftJoin('categories', 'products.categoryId', '=', 'categories.id') // Left join with categories
                             ->with(['product:id,productName,sizeOrWeight,categoryId', 'sector:id,name']); // Eager load related data

            // Apply filters based on request parameters
            if ($request->has('sectorId') && $request->sectorId != null) {
                $query->where('feed_stocks.sectorId', $request->sectorId);
            }

            if ($request->has('productId') && $request->productId != null) {
                $query->where('feed_stocks.productId', $request->productId);
            }

            if ($request->has('closing') && $request->closing != null) {
                $query->where('feed_stocks.closing', $request->closing);
            }

            if ($request->has('categoryId') && $request->categoryId != null) {
                $query->where('products.categoryId', $request->categoryId); // Filter by category ID
            }

            // Check if trDate filter is provided
            if ($request->has('trDate') && $request->trDate != null) {
                // Filter by specific transaction date
                $query->whereDate('feed_stocks.trDate', $request->trDate);
            } else {
                // If no trDate filter is provided, get the latest date available
                $latestDate = FeedStock::max('trDate');
                $query->whereDate('feed_stocks.trDate', $latestDate);
            }

            // Order by date in descending order to get recent data first
            $query->orderBy('feed_stocks.trDate', 'desc');

            // Apply pagination for efficient handling of large datasets
            $perPage = $request->get('per_page', 100); // Default to 100 items per page
            //return $query->paginate($perPage);

            $data = $query->paginate($perPage);
            // **Transform to Add Bag Calculation**
            $data->getCollection()->transform(function ($item) {
                $sizeOrWeight = (float) $item->product->sizeOrWeight;
                $closing = (float) $item->closing;
                $item->bag = $sizeOrWeight > 0 ? $closing / $sizeOrWeight : 0; // Prevent division by zero
                return $item;
            });

            return $data;
        });
    }

    public function FeedstoreOrUpdateStockMINUS($sectorId, $productId, $qty, $trDate)
    {
        return DB::transaction(function () use ($sectorId, $productId, $qty, $trDate) {
            // Step 1: Get the most recent closing balance before the current transaction date
            $previousDayStock = FeedStock::where('sectorId', $sectorId)
                ->where('productId', $productId)
                ->where('trDate', '<', $trDate)
                ->orderBy('trDate', 'desc')
                ->first();

            // If no previous entry exists, start with a balance of 0
            $previousClosingBalance = $previousDayStock ? $previousDayStock->closing : 0;

            // Step 2: Check if an entry exists for the current day
            $existingStock = FeedStock::where('sectorId', $sectorId)
                ->where('productId', $productId)
                ->whereDate('trDate', $trDate)
                ->first();

            if ($existingStock) {
                // If stock exists for the same day, update the closing balance by adding qty
                $existingStock->update([
                    'closing' => $existingStock->closing - $qty
                ]);
            } else {
                // If no stock exists for the current day, create a new entry with the new closing balance
                $newClosingBalance = $previousClosingBalance - $qty;

                $existingStock = FeedStock::create([
                    'sectorId' => $sectorId,
                    'productId' => $productId,
                    'closing' => $newClosingBalance,
                    'trDate' => $trDate,
                ]);
            }

            return $existingStock;
        });
    }

    // public function FeedstoreOrUpdateStock($sectorId,$productId,$qty,$trDate,$categoryId,$subCategoryId,$childCategoryId,$receiveQty = 0,$unitCost = null,$batchNo = null)
    //  {
    //     return DB::transaction(function () use (
    //         $sectorId,
    //         $productId,
    //         $qty,
    //         $trDate,
    //         $categoryId,
    //         $subCategoryId,
    //         $childCategoryId,
    //         $receiveQty,
    //         $unitCost,
    //         $batchNo
    //     ) {
    //         /*
    //         |--------------------------------------------------------------------------
    //         | Normalize batchNo
    //         |--------------------------------------------------------------------------
    //         */
    //         $batchNo = $batchNo !== null ? trim((string) $batchNo) : null;

    //         if ($batchNo === '') {
    //             $batchNo = null;
    //         }

    //         /*
    //         |--------------------------------------------------------------------------
    //         | Step 1: Check existing stock for same date + same batch
    //         |--------------------------------------------------------------------------
    //         | sectorId + productId + trDate + batchNo
    //         */
    //         $existingStockQuery = FeedStock::where('sectorId', $sectorId)
    //             ->where('productId', $productId)
    //             ->whereDate('trDate', $trDate);

    //         if ($batchNo === null) {
    //             $existingStockQuery->whereNull('batchNo');
    //         } else {
    //             $existingStockQuery->where('batchNo', $batchNo);
    //         }

    //         $existingStock = $existingStockQuery
    //             ->lockForUpdate()
    //             ->first();

    //         /*
    //         |--------------------------------------------------------------------------
    //         | Step 2: If same batch already exists on same date, update that row
    //         |--------------------------------------------------------------------------
    //         */
    //         if ($existingStock) {
    //             $existingStock->update([
    //                 'closing'         => (float) ($existingStock->closing ?? 0) + (float) $qty,
    //                 'receiveQty'      => (float) ($existingStock->receiveQty ?? 0) + (float) $receiveQty,
    //                 'unitCost'        => $unitCost ?? $existingStock->unitCost,
    //                 'batchNo'         => $batchNo ?? $existingStock->batchNo,
    //                 'categoryId'      => $categoryId,
    //                 'subCategoryId'   => $subCategoryId,
    //                 'childCategoryId' => $childCategoryId,
    //                 'updated_at'      => now(),
    //             ]);

    //             return $existingStock->fresh();
    //         }

    //         /*
    //         |--------------------------------------------------------------------------
    //         | Step 3: Get latest closing balance before creating new batch row
    //         |--------------------------------------------------------------------------
    //         | Latest closing mane product + sector er last stock balance.
    //         */
    //         $lastStock = FeedStock::where('sectorId', $sectorId)
    //             ->where('productId', $productId)
    //             ->whereDate('trDate', '<=', $trDate)
    //             ->orderByDesc('trDate')
    //             ->orderByDesc('id')
    //             ->lockForUpdate()
    //             ->first();

    //         $previousClosingBalance = $lastStock ? (float) ($lastStock->closing ?? 0) : 0;

    //         /*
    //         |--------------------------------------------------------------------------
    //         | Step 4: Create new stock row for new batch
    //         |--------------------------------------------------------------------------
    //         */
    //         $newClosingBalance = $previousClosingBalance + (float) $qty;

    //         return FeedStock::create([
    //             'sectorId'        => $sectorId,
    //             'productId'       => $productId,
    //             'closing'         => $newClosingBalance,
    //             'trDate'          => $trDate,
    //             'receiveQty'      => $receiveQty,
    //             'unitCost'        => $unitCost,
    //             'batchNo'         => $batchNo,
    //             'categoryId'      => $categoryId,
    //             'subCategoryId'   => $subCategoryId,
    //             'childCategoryId' => $childCategoryId,
    //             'created_at'      => now(),
    //             'updated_at'      => now(),
    //         ]);
    //     });
    // }

    public function FeedstoreOrUpdateStock(
        $sectorId,
        $productId,
        $qty,
        $trDate,
        $categoryId,
        $subCategoryId,
        $childCategoryId,
        $receiveQty = 0,
        $unitCost = null,
        $batchNo = null
    ) {
        return DB::transaction(function () use (
            $sectorId,
            $productId,
            $qty,
            $trDate,
            $categoryId,
            $subCategoryId,
            $childCategoryId,
            $receiveQty,
            $unitCost,
            $batchNo
        ) {
            $batchNo = $batchNo !== null ? trim((string) $batchNo) : null;

            if ($batchNo === '') {
                $batchNo = null;
            }

            /*
            |--------------------------------------------------------------------------
            | Batch wise stock row find
            |--------------------------------------------------------------------------
            */
            $stockQuery = FeedStock::where('sectorId', $sectorId)
                ->where('productId', $productId);

            if ($batchNo) {
                $stockQuery->where('batchNo', $batchNo);
            } else {
                $stockQuery->whereDate('trDate', $trDate)
                    ->whereNull('batchNo');
            }

            $existingStock = $stockQuery
                ->lockForUpdate()
                ->first();

            /*
            |--------------------------------------------------------------------------
            | Same batch already exists
            |--------------------------------------------------------------------------
            */
            if ($existingStock) {
                $existingStock->update([
                    'closing'         => (float) ($existingStock->closing ?? 0) + (float) $qty,
                    'receiveQty'      => (float) ($existingStock->receiveQty ?? 0) + (float) $receiveQty,
                    'unitCost'        => $unitCost ?? $existingStock->unitCost,
                    'categoryId'      => $categoryId,
                    'subCategoryId'   => $subCategoryId,
                    'childCategoryId' => $childCategoryId,
                    'updated_at'      => now(),
                ]);

                return $existingStock->fresh();
            }

            /*
            |--------------------------------------------------------------------------
            | New batch
            |--------------------------------------------------------------------------
            */
            return FeedStock::create([
                'sectorId'        => $sectorId,
                'productId'       => $productId,
                'closing'         => (float) $qty,
                'trDate'          => $trDate,
                'receiveQty'      => (float) $receiveQty,
                'issueQty'        => 0,
                'unitCost'        => $unitCost,
                'batchNo'         => $batchNo,
                'categoryId'      => $categoryId,
                'subCategoryId'   => $subCategoryId,
                'childCategoryId' => $childCategoryId,
                'created_at'      => now(),
                'updated_at'      => now(),
            ]);
        });
    }


    public function FeedstoreOrUpdateStockdeDuction($sectorId, $productId, $qty, $trDate)
    {
        return DB::transaction(function () use ($sectorId, $productId, $qty, $trDate) {
            // Step 1: Get the most recent closing balance before the current transaction date
            $previousDayStock = FeedStock::where('sectorId', $sectorId)
                ->where('productId', $productId)
                ->where('trDate', '<', $trDate)
                ->orderBy('trDate', 'desc')
                ->first();

            // If no previous entry exists, start with a balance of 0
            $previousClosingBalance = $previousDayStock ? $previousDayStock->closing : 0;

            // Step 2: Check if an entry exists for the current day
            $existingStock = FeedStock::where('sectorId', $sectorId)
                ->where('productId', $productId)
                ->whereDate('trDate', $trDate)
                ->first();

            if ($existingStock) {
                // If stock exists for the same day, update the closing balance by adding qty
                $existingStock->update([
                    'closing' => $existingStock->closing - $qty
                ]);
            } else {
                // If no stock exists for the current day, create a new entry with the new closing balance
                $newClosingBalance = $previousClosingBalance - $qty;

                $existingStock = FeedStock::create([
                    'sectorId' => $sectorId,
                    'productId' => $productId,
                    'closing' => $newClosingBalance,
                    'trDate' => $trDate,
                ]);
            }

            return $existingStock;
        });
    }

    public function getFeedLatestProductStocksByChildCategory(int $sectorId, int $childCategoryId)
    {
        // Cache key for this query
        $cacheKey = "latest_stock_sector_{$sectorId}_childCategory_{$childCategoryId}";
        $cacheDuration = now()->addMinutes(5); // Cache for 10 minutes

        return Cache::remember($cacheKey, $cacheDuration, function () use ($sectorId, $childCategoryId) {
            // Step 1: Optimize using subquery to get the latest closing for each product
            return DB::table('feed_stocks as es')
                ->join('products as p', 'es.productId', '=', 'p.id')
                ->join('child_categories as cc', 'p.childCategoryId', '=', 'cc.id')
                ->leftJoin('feed_production_ledgers as el', function ($join) use ($sectorId) {
                    // Join to get the latest lockQty from feed_production_ledgers for each product in the sector
                    $join->on('el.productId', '=', 'p.id')
                         ->on('el.sectorId', '=', DB::raw($sectorId))
                         ->whereIn('el.id', function ($query) use ($sectorId) {
                             $query->select(DB::raw('MAX(id)'))
                                   ->from('feed_production_ledgers')
                                   ->where('sectorId', $sectorId)
                                   ->groupBy('productId');
                         });
                })
                ->select(
                    'cc.id as childCategoryId',
                    'cc.childCategoryName as childCategoryName', // Adjust if renamed to 'name'
                    'p.id as productId',
                    'p.productName',
                    'p.sizeOrWeight',
                    'p.shortName',
                    'p.batchNo',
                    'es.closing as closingBalance',
                    'es.trDate as latestDate',
                    DB::raw('COALESCE(CAST(el."lockQty" AS NUMERIC), 0) as lockQuantity') // Use double quotes around lockQty
                )
                ->where('es.sectorId', $sectorId)
                ->where('p.childCategoryId', $childCategoryId)
                ->whereIn('es.id', function ($query) use ($sectorId) {
                    // Subquery to get the latest record ID for each product in feed_stocks
                    $query->select(DB::raw('MAX(id)'))
                        ->from('feed_stocks')
                        ->where('sectorId', $sectorId)
                        ->groupBy('productId');
                })
                ->orderBy('cc.id')
                ->orderBy('p.id')
                ->get();
        });
    }
    public function getFeedLatestProductStocksByCategory(int $sectorId, int $categoryId)
    {

        $cacheKey = "latest_stock_sector_{$sectorId}_category_{$categoryId}";
        $cacheDuration = now()->addMinutes(5);

        return Cache::remember($cacheKey, $cacheDuration, function () use ($sectorId, $categoryId) {
            return DB::table('feed_stocks as es')
                ->join('products as p', 'es.productId', '=', 'p.id')
                ->join('categories as c', 'p.categoryId', '=', 'c.id')
                ->leftJoin('feed_production_ledgers as el', function ($join) use ($sectorId) {
                    $join->on('el.productId', '=', 'p.id')
                         ->on('el.sectorId', '=', DB::raw($sectorId))
                         ->whereIn('el.id', function ($query) use ($sectorId) {
                             $query->select(DB::raw('MAX(id)'))
                                   ->from('feed_production_ledgers')
                                   ->where('sectorId', $sectorId)
                                   ->groupBy('productId');
                         });
                })
                ->select(
                    'c.id as categoryId',
                    'c.name as categoryName',
                    'p.id as productId',
                    'p.productName',
                    'p.sizeOrWeight',
                    'p.shortName',
                    'p.batchNo',
                    'es.closing as closingBalance',
                    'es.trDate as latestDate',
                    DB::raw('COALESCE(CAST(el."lockQty" AS NUMERIC), 0) as lockQuantity')
                )
                ->where('es.sectorId', $sectorId)
                ->where('p.categoryId', $categoryId)
                ->whereIn('es.id', function ($query) use ($sectorId) {
                    $query->select(DB::raw('MAX(id)'))
                        ->from('feed_stocks')
                        ->where('sectorId', $sectorId)
                        ->groupBy('productId');
                })
                ->orderBy('c.id')
                ->orderBy('p.id')
                ->get();
        });
    }



public function getFeedOpeningBalance($sectorId, $productId, $trDate)
    {
        // Query to find the latest closing balance before the given trDate
        $result = DB::table('feed_stocks')
            ->where('sectorId', $sectorId)
            ->where('productId', $productId)
            ->where('trDate', '<', $trDate)
            ->orderBy('trDate', 'desc')
            ->orderBy('id', 'desc')
            ->value('closing'); // Fetch the 'closing' value

        // Return the result or default to 0 if no previous record is found
        return $result ?? 0;
    }



}