<?php

namespace App\Http\Controllers\Api\Feed;

use App\Http\Controllers\Controller;
use App\Http\Requests\Feed\FeedReceiveRequest;
use App\Http\Resources\Feed\FeedReceiveResource;
use App\Models\FeedReceive;
use App\Models\FeedReceiveDetail;
use App\Models\InventorySerial;
use App\Services\FeedProductionLedgerService;
use App\Services\FeedStockService;
use Illuminate\Http\Request;
use App\Services\CacheService;
use Illuminate\Support\Facades\DB;
use App\Services\LabourDetailsAddService;
use App\Traits\SectorFilter;
use Illuminate\Http\JsonResponse;
class FeedReceiveController extends Controller
{
    use SectorFilter;

    protected $ledgerService;
    protected $feedStockService;
    protected $cacheService;

    protected $labourDetailsAddService;
    public function __construct(FeedProductionLedgerService $ledgerService, FeedStockService $feedStockService, CacheService $cacheService,LabourDetailsAddService $labourDetailsAddService)
    {
        $this->ledgerService = $ledgerService;
        $this->feedStockService = $feedStockService;
        $this->cacheService = $cacheService;
        $this->labourDetailsAddService = $labourDetailsAddService;

    }

    public function indexOld(Request $request)
    {
        $startDate = $request->startDate ?? now()->subMonth()->format('Y-m-d');
        $endDate = $request->endDate ?? now()->format('Y-m-d');
        $recId = $request->recId ?? null;
        $transferFrom = $request->transferFrom ?? null;
        $recStore = $request->recStore ?? null;
        $status = $request->status ?? null;
        $productId = $request->productId ?? null;
        $childCategoryId = $request->childCategoryId ?? null;
        $query = FeedReceive::query();

        // Filter by recId
        if ($recId) {
            $query->where('recId', 'LIKE', '%' . $recId . '%');
        }
        // Filter by transferFrom
        if ($transferFrom) {
            $query->orWhere('transferFrom', $transferFrom);
        }

        // Filter by recStore
        if ($recStore) {
            $query->orWhere('recStore', $recStore);
        }

        //filter date
        if ($startDate && $endDate) {
            $query->whereBetween('date', [$startDate, $endDate]);
        }

        // Filter by status
        if ($status) {
            $query->where('status', $status);
        }

        // Filter by productId within feedTransferDetails
        if ($productId) {
            $query->whereHas('details', function ($q) use ($productId) {
                $q->where('productId', $productId);
            });
        }
        // Filter by childCategoryId within feedTransferDetails' products
        if ($childCategoryId) {
            $query->whereHas('details.product', function ($q) use ($childCategoryId) {
                $q->where('childCategoryId', $childCategoryId);
            });
        }

        // Fetch receives with eager loading of related data
        //$receives = $query->orderBy('created_at', 'desc')->paginate(100);
        $receives = $query->with(['details.product.childCategory'])->orderBy('created_at', 'desc')->paginate(100);


        // Check if any Production found
        if ($receives->isEmpty()) {
            return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
        }

        // Use the FeedReceiveResource to transform the data
        $transformedReceives = FeedReceiveResource::collection($receives);

        // Return receives transformed with the resource
        return response()->json([
            'message' => 'Success!',
            'data' => $transformedReceives
        ], 200);
    }

    public function index(Request $request)
    {
        $startDate = $request->startDate ?? now()->subMonth()->format('Y-m-d');
        $endDate = $request->endDate ?? now()->format('Y-m-d');

        $recId = $request->recId;
        $transferFrom = $request->transferFrom;
        $recStore = $request->recStore;
        $status = $request->status;
        $productId = $request->productId;
        $childCategoryId = $request->childCategoryId;
        $sn = $request->sn;
        $limit = $request->input('limit', 100);

        $query = FeedReceive::query();

        // ✅ Sector-based filter
        $userId = auth()->id();
        $canPass = $this->adminFilter($userId);

        if (!$canPass) {
            $sectorIds = \App\Models\UserManagesSectors::where('userId', $userId)->pluck('sectorId')->toArray();

            if (!empty($sectorIds)) {
                $query->where(function ($q) use ($sectorIds) {
                    $q->whereIn('transferFrom', $sectorIds)
                      ->orWhereIn('recStore', $sectorIds);
                });
            } else {
                return response()->json(['message' => 'No sector access assigned.'], 403);
            }
        }

        // Filters
        if ($recId) {
            $query->where('recId', 'LIKE', '%' . $recId . '%');
        }

        if ($transferFrom) {
            $query->where('transferFrom', $transferFrom);
        }

        if ($recStore) {
            $query->where('recStore', $recStore);
        }

        if ($startDate && $endDate) {
            $query->whereBetween('date', [$startDate, $endDate]);
        }

        if ($status) {
            $query->where('status', $status);
        }

        if ($productId) {
            $query->whereHas('details', function ($q) use ($productId) {
                $q->where('productId', $productId);
            });
        }

        if ($childCategoryId) {
            $query->whereHas('details.product', function ($q) use ($childCategoryId) {
                $q->where('childCategoryId', $childCategoryId);
            });
        }
       //sn
        // if ($sn) {
        //     $query->whereHas('details', function ($q) use ($sn) {
        //         $q->where('sn', $sn);
        //     });
        // }
        if ($sn) {
            $query->whereHas('details', function ($q) use ($sn) {
                $q->where('sn', 'LIKE', '%' . $sn . '%');
            });
        }

        // Eager load
        $receives = $query->with(['details.product.childCategory'])
                          ->orderBy('created_at', 'desc')
                          ->paginate($limit);

        return response()->json([
            'message' => 'Success!',
            'data' => FeedReceiveResource::collection($receives),
            'meta' => [
                'current_page' => $receives->currentPage(),
                'last_page'    => $receives->lastPage(),
                'per_page'     => $receives->perPage(),
                'total'        => $receives->total(),
            ]
        ], 200);
    }


    public function storeOld(FeedReceiveRequest $request)
    {
        DB::beginTransaction();
        try {
            // Create feed transfer record
            $feedReceive = FeedReceive::create([
                'recId' => $request->recId,
                'transferId' => $request->transferId,
                'oldTransferId' => $request->oldTransferId,
                //'transferFrom' => $request->transferFrom['id'] ?? null, // Store only the ID
                'transferFrom' => $request->transferFrom, // Store only the ID
                'recHead' => $request->recHead,
                'recStore' => $request->recStore,
                'chalanNo' => $request->chalanNo,
                'date' => $request->date,
                'unLoadBy' => $request->unLoadBy,
                'labourGroupId' => $request->labourGroupId,
                'labourBill' => $request->labourBill,
                'isLabourBill' => $request->isLabourBill,
                'remarks' => $request->remarks,
                'crBy' => auth()->id(),
                'appBy' => null,
                'status' => 'pending',
            ]);

            // Create feed transfer details
            foreach ($request->details as $detail) {
                FeedReceiveDetail::create([
                    'receiveId' => $feedReceive->id,
                    'productId' => $detail['productId'],
                    'oldProductId' => $detail['oldProductId'],
                    'unitId' => $detail['unitId'],
                    'sn' => $detail['sn'],
                    'trQty' => $detail['trQty'],
                    'rQty' => $detail['rQty'],
                    'unitCost' => $detail['unitCost'],
                    'deviationQty' => $detail['deviationQty'],
                    'batchNo' => $detail['batchNo'],
                    'note' => $detail['note'],
                ]);
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Feed Receive created successfully.',
                'data' => new FeedReceiveResource($feedReceive)
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating the feed transfer.', 500);
        }
    }


    public function store(FeedReceiveRequest $request)
    {
        DB::beginTransaction();
        try {
            // Create feed transfer record
            $feedReceive = FeedReceive::create([
                'recId' => $request->recId,
                'transferId' => $request->transferId,
                'oldTransferId' => $request->oldTransferId,
                //'transferFrom' => $request->transferFrom['id'] ?? null, // Store only the ID
                'transferFrom' => $request->transferFrom, // Store only the ID
                'recHead' => $request->recHead,
                'recStore' => $request->recStore,
                'chalanNo' => $request->chalanNo,
                'date' => $request->date,
                'unLoadBy' => $request->unLoadBy,
                'labourGroupId' => $request->labourGroupId,
                'labourBill' => $request->labourBill,
                'isLabourBill' => $request->isLabourBill,
                'remarks' => $request->remarks,
                'crBy' => auth()->id(),
                'appBy' => null,
                'status' => 'pending',
            ]);

            // Create feed transfer details
            foreach ($request->details as $detail) {
                FeedReceiveDetail::create([
                    'receiveId' => $feedReceive->id,
                    'productId' => $detail['productId'],
                    'oldProductId' => $detail['oldProductId'],
                    'unitId' => $detail['unitId'],
                    'sn' => $detail['sn'],
                    'trQty' => $detail['trQty'],
                    'rQty' => $detail['rQty'],
                    'unitCost' => $detail['unitCost'],
                    'deviationQty' => $detail['deviationQty'],
                    'batchNo' => $detail['batchNo'],
                    'categoryId' => $detail['categoryId'],
                    'subCategoryId' => $detail['subCategoryId'],
                    'childCategoryId' => $detail['childCategoryId'],
                    'note' => $detail['note'],
                ]);
                 // 🔹 2) SN - inventory_serials row create
            if (!empty($detail['sn'])) {

                $snList = is_array($detail['sn'])
                    ? $detail['sn']
                    : preg_split('/[\s,]+/', $detail['sn'], -1, PREG_SPLIT_NO_EMPTY);

                foreach ($snList as $sn) {
                    $sn = trim($sn);
                    if ($sn === '') {
                        continue;
                    }

                    InventorySerial::create([
                        'product_id'      => $detail['productId'],
                        'batch_id'        => $detail['batchNo'],
                        'sector_id'       => $request->recStore,
                        'serial_no'       => $sn,
                        'barcode_no'      => null,
                        'purchase_date'   => $request->date,
                        'activation_date' => $request->date,
                        'expiry_date'     => null,
                        'status'          => 'in_stock',
                        'issued_vehicle_id' => null,
                        'warranty_claim_id' => null,
                    ]);
                }
            }
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Transport Receive created successfully.',
                'data' => new FeedReceiveResource($feedReceive)
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating the transport transfer.', 500);
        }
    }


    public function show($id)
    {
        $feedReceive = FeedReceive::with('details')->firstWhere('id', $id);
        if (!$feedReceive) {
            return response()->json(['message' => 'Feed receive not found'], 404);
        }
        return new FeedReceiveResource($feedReceive);
    }



    public function update(FeedReceiveRequest $request, $id)
    {
        $feedReceive = FeedReceive::findOrFail($id);

        if ($feedReceive->status === 'approved') {
            return response()->json([
                'error' => 'This record is approved and cannot be updated.'
            ], 403);
        }

        DB::beginTransaction();
        try {
            // Update feedReceive record
            $feedReceive->update($request->validated());

            // Update FeedReceiveDetail records
            FeedReceiveDetail::where('receiveId', $feedReceive->id)->delete();
            foreach ($request->details as $detail) {
                FeedReceiveDetail::create(array_merge($detail, ['receiveId' => $feedReceive->id]));
            }

            DB::commit();
            return new FeedReceiveResource($feedReceive->load('details'));
        } catch (\Exception $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }


    // public function updateStatusMain(Request $request, $id)
    // {
    //     // Find the feed receive record
    //     $feedReceive = FeedReceive::find($id);

    //     if (!$feedReceive) {
    //         return response()->json([
    //             'status' => 'error',
    //             'message' => 'Transport receive not found.'
    //         ], 404);
    //     }

    //     // Validate the status field
    //     $request->validate([
    //         'status' => 'required|string|in:approved,pending,declined'
    //     ]);

    //     // Prevent status updates if already approved or declined
    //     if (in_array($feedReceive->status, ['approved', 'declined'])) {
    //         return response()->json([
    //             'status' => 'error',
    //             'message' => 'Cannot update status of an approved or declined transport receive.'
    //         ], 403);
    //     }

    //     if ($request->status === 'approved') {
    //         foreach ($feedReceive->details as $detail) {
    //             $productId = $detail->productId;
    //             $trQty = $detail->trQty;
    //             $rQty = $detail->rQty;

    //             // Reduce lockQty for the specified product and sector
    //             DB::table('feed_stocks')
    //                 ->where('sectorId', $feedReceive->transferFrom)
    //                 ->where('productId', $productId)
    //                 ->decrement('lockQty', $trQty);

    //             DB::table('feed_stocks')
    //                 ->where('sectorId', $feedReceive->transferFrom)
    //                 ->where('productId', $productId)
    //                 ->update([
    //                     'lockQty' => DB::raw('GREATEST("lockQty", 0)')
    //                 ]);

    //             $lastClosingBalance = DB::table('feed_production_ledgers')
    //                 ->where('sectorId', $feedReceive->transferFrom)
    //                 ->where('productId', $productId)
    //                 ->where('status', 'approved')
    //                 ->orderBy('id', 'desc')
    //                 ->value('closingBalance') ?? 0;

    //             $newClosingBalance = $lastClosingBalance - $trQty;

    //             $trId = $feedReceive->feedTransfers->trId ?? null;

    //             if ($trId) {
    //                 DB::table('feed_production_ledgers')
    //                     ->where('transactionId', $trId)
    //                     ->where('sectorId', $feedReceive->transferFrom)
    //                     ->where('productId', $productId)
    //                     ->update([
    //                         'lockQty' => 0,
    //                         'closingBalance' => $newClosingBalance,
    //                         'remarks' => 'Feed Transfer received',
    //                         'appBy' => auth()->id(),
    //                         'status' => 'approved',
    //                         'updated_at' => now(),
    //                     ]);

    //                 // feed_transfers
    //                 DB::table('feed_transfers')
    //                     ->where('trId', $trId)
    //                     ->update([
    //                         'status' => 'received',
    //                         'updated_at' => now(),
    //                     ]);
    //             }

    //             $this->ledgerService->createFeedReceiveLedgerEntry(
    //                 $feedReceive->recStore,
    //                 $productId,
    //                 $feedReceive->recId,
    //                 'SalesPointReceive',
    //                 $feedReceive->date,
    //                 $trQty,
    //                 'Feed Receive',
    //                 $detail->unitCost,
    //                 $detail->batchNo,
    //                 $rQty
    //             );

    //             $this->feedStockService->FeedstoreOrUpdateStock(
    //                 $feedReceive->recStore,
    //                 $productId,
    //                 $trQty,
    //                 $feedReceive->date,
    //                 $rQty,
    //                 $detail->unitCost,
    //                 $detail->batchNo
    //             );



    //             // ✅ Only add labour detail if loadBy exists
    //             if (!empty($feedReceive->unLoadBy)) {
    //                 $this->labourDetailsAddService->addLabourDetail(
    //                     labourId: $feedReceive->unLoadBy,
    //                     depotId: $feedReceive->recStore,
    //                     transactionId: $feedReceive->recId,
    //                     transactionType: 'productionReceive',
    //                     workType: 'Feed Receive',
    //                     tDate: $feedReceive->date,
    //                     qty: $rQty,
    //                     status: 'approved'
    //                 );
    //             }

    //         }
    //     }

    //     // Update the feed receive status
    //     $feedReceive->status = $request->status;
    //     $feedReceive->appBy = auth()->id();
    //     $feedReceive->save();
    //     $this->cacheService->clearAllCache();

    //     return response()->json([
    //         'status' => 'success',
    //         'message' => 'Transport receive status updated successfully.',
    //         'data' => $feedReceive
    //     ], 200);
    // }

    public function updateStatus(Request $request, $id)
    {
        // Find the feed receive record
        $feedReceive = FeedReceive::find($id);

        if (!$feedReceive) {
            return response()->json([
                'status' => 'error',
                'message' => 'Transport receive not found.'
            ], 404);
        }

        // Validate the status field
        $request->validate([
            'status' => 'required|string|in:approved,pending,declined'
        ]);

        // Prevent status updates if already approved or declined
        if (in_array($feedReceive->status, ['approved', 'declined'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Cannot update status of an approved or declined transport receive.'
            ], 403);
        }

        if ($request->status === 'approved') {
            foreach ($feedReceive->details as $detail) {
                $productId = $detail->productId;
                $trQty = $detail->trQty;
                $rQty = $detail->rQty;

                // Reduce lockQty for the specified product and sector
                DB::table('feed_stocks')
                    ->where('sectorId', $feedReceive->transferFrom)
                    ->where('productId', $productId)
                    ->decrement('lockQty', $trQty);

                DB::table('feed_stocks')
                    ->where('sectorId', $feedReceive->transferFrom)
                    ->where('productId', $productId)
                    ->update([
                        'lockQty' => DB::raw('GREATEST("lockQty", 0)')
                    ]);

                $lastClosingBalance = DB::table('feed_production_ledgers')
                    ->where('sectorId', $feedReceive->transferFrom)
                    ->where('productId', $productId)
                    ->where('status', 'approved')
                    ->orderBy('id', 'desc')
                    ->value('closingBalance') ?? 0;

                $newClosingBalance = $lastClosingBalance - $trQty;

                $trId = $feedReceive->feedTransfers->trId ?? null;

                if ($trId) {
                    DB::table('feed_production_ledgers')
                        ->where('transactionId', $trId)
                        ->where('sectorId', $feedReceive->transferFrom)
                        ->where('productId', $productId)
                        ->update([
                            'lockQty' => 0,
                            'closingBalance' => $newClosingBalance,
                            'remarks' => 'Feed Transfer received',
                            'appBy' => auth()->id(),
                            'status' => 'approved',
                            'updated_at' => now(),
                        ]);

                    // feed_transfers
                    DB::table('feed_transfers')
                        ->where('trId', $trId)
                        ->update([
                            'status' => 'received',
                            'updated_at' => now(),
                        ]);
                }

                $this->ledgerService->createFeedReceiveLedgerEntry(
                    $feedReceive->recStore,
                    $productId,
                    $feedReceive->recId,
                    'SalesPointReceive',
                    $feedReceive->date,
                    $trQty,
                    'Feed Receive',
                    $detail->categoryId,
                    $detail->subCategoryId,
                    $detail->childCategoryId,
                    $detail->unitCost,
                    $detail->batchNo,
                    $rQty

                );

                $this->feedStockService->FeedstoreOrUpdateStock(
                    $feedReceive->recStore,
                    $productId,
                    $trQty,
                    $feedReceive->date,
                    $detail->categoryId,
                    $detail->subCategoryId,
                    $detail->childCategoryId,
                    $detail->rQty,
                    $detail->unitCost,
                    $detail->batchNo,
                );

                // ✅ Only add labour detail if loadBy exists
                if (!empty($feedReceive->unLoadBy)) {
                    $this->labourDetailsAddService->addLabourDetail(
                        labourId: $feedReceive->unLoadBy,
                        depotId: $feedReceive->recStore,
                        transactionId: $feedReceive->recId,
                        transactionType: 'productionReceive',
                        workType: 'Feed Receive',
                        tDate: $feedReceive->date,
                        qty: $rQty,
                        status: 'approved'
                    );
                }

            }
        }

        // Update the feed receive status
        $feedReceive->status = $request->status;
        $feedReceive->appBy = auth()->id();
        $feedReceive->save();
        $this->cacheService->clearAllCache();

        return response()->json([
            'status' => 'success',
            'message' => 'Transport receive status updated successfully.',
            'data' => $feedReceive
        ], 200);
    }

    public function destroy($id)
    {
        $feedReceive = FeedReceive::find($id);
        if (!$feedReceive) {
            return response()->json(['message' => 'Feed Receive not found'], 404);
        }
        $feedReceive->delete();
        return response()->json([
            'message' => 'Transport Transfer deleted successfully',
        ],200);
    }

//     //
//     public function getNextBatchNo($productId)
// {
//     $today = now()->format('ymd');

//     // 🔥 Get LAST batch for THIS PRODUCT only (ignore date)
//     $lastBatch = DB::table('feed_receives_details')
//         ->where('productId', $productId)
//         ->orderBy('batchNo', 'desc')
//         ->value('batchNo');

//     if (!$lastBatch) {
//         $next = 1;
//     } else {
//         $parts = explode('-', $lastBatch);
//         $next = intval(end($parts)) + 1;
//     }

//     $batchNo = sprintf('%s-%s-%03d', $productId, $today, $next);

//     return response()->json(['batchNo' => $batchNo]);
// }


public function getNextBatchNo000Old($productId): JsonResponse
{
    $last = DB::table('feed_receive_details')
        ->where('productId', $productId)
        ->whereNotNull(DB::raw('"batchNo"'))
        ->orderByRaw('CAST(SUBSTRING("batchNo" FROM \'[0-9]+$\') AS INTEGER) DESC')
        ->first();

    if ($last && preg_match('/(\d+)$/', $last->batchNo, $m)) {
        $next = intval($m[1]) + 1;
    } else {
        $next = 1;
    }

    $batch = str_pad($next, 3, '0', STR_PAD_LEFT); // 001, 002, 003

    return response()->json([
        'success' => true,
        'batchNo' => $batch
    ]);
}

public function getNextBatchNo($productId): JsonResponse
{
    $productId = (int) $productId;

    // New format: B-productId-A00001
    $prefix = 'B-' . $productId . '-';

    /*
     |--------------------------------------------------------------------------
     | Find latest batch for this product only
     |--------------------------------------------------------------------------
     */
    $lastBatches = DB::table('feed_receive_details')
        ->where('productId', $productId)
        ->whereNotNull('batchNo')
        ->where('batchNo', 'LIKE', $prefix . '%')
        ->pluck('batchNo');

    $maxLetter = 'A';
    $maxNumber = 0;
    $found = false;

    foreach ($lastBatches as $batchNo) {
        $batchNo = trim((string) $batchNo);

        // Match only: B-productId-A00001
        $pattern = '/^B-' . preg_quote((string) $productId, '/') . '-([A-Z])([0-9]{5})$/';

        if (preg_match($pattern, $batchNo, $m)) {
            $letter = $m[1];          // A, B, C...
            $number = (int) $m[2];    // 00001 => 1

            if (
                !$found ||
                ord($letter) > ord($maxLetter) ||
                (ord($letter) === ord($maxLetter) && $number > $maxNumber)
            ) {
                $maxLetter = $letter;
                $maxNumber = $number;
                $found = true;
            }
        }
    }

    if (!$found) {
        $nextLetter = 'A';
        $nextNumber = 1;
    } else {
        if ($maxNumber >= 99999) {
            if ($maxLetter === 'Z') {
                return response()->json([
                    'success' => false,
                    'message' => 'Batch number limit exceeded for this product.',
                ], 422);
            }

            $nextLetter = chr(ord($maxLetter) + 1);
            $nextNumber = 1;
        } else {
            $nextLetter = $maxLetter;
            $nextNumber = $maxNumber + 1;
        }
    }

    $batchNo = sprintf('B-%d-%s%05d', $productId, $nextLetter, $nextNumber);

    return response()->json([
        'success' => true,
        'batchNo' => $batchNo,
    ]);
}

public function nextSnStart(Request $r)
{
    $r->validate([
        'productId' => 'required|integer',
        'prefix'    => 'required|string', // e.g. "104-260128"
    ]);

    $productId = (int) $r->productId;
    $prefix    = trim((string) $r->prefix);

    //  regex escape prefix  '-' safe
    $escapedPrefix = preg_replace('/([\\\\.^$|()\\[\\]{}*+?\\-])/','\\\\$1', $prefix);

    // sn is comma-separated string; extract all matches like: {prefix}-{3digits}
    // then take max of the 3digits part
    $row = DB::selectOne("
        SELECT COALESCE(MAX((m)[1]::int), 0) AS max_suffix
        FROM (
            SELECT regexp_matches(\"sn\", ? || '-([0-9]{3})', 'g') AS m
            FROM \"feed_receive_details\"
            WHERE \"productId\" = ?
              AND \"sn\" IS NOT NULL
              AND \"sn\" <> ''
              AND \"sn\" LIKE '%' || ? || '-%'
        ) t
    ", [$escapedPrefix, $productId, $prefix]);

    $maxSuffix = (int) ($row->max_suffix ?? 0);
    $nextStart = $maxSuffix + 1;

    if ($nextStart <= 0) $nextStart = 1;
    if ($nextStart > 999) $nextStart = 1;

    return response()->json([
        'nextStart' => $nextStart,
    ]);
}

    //approved oldTransferId marked
public function approvedOldTransferIds()
{
    $ids = FeedReceive::whereNotNull('oldTransferId')
        ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved'])
        ->pluck('oldTransferId')
        ->map(fn ($id) => (string) $id)
        ->values();

    return response()->json([
        'data' => $ids
    ]);
}




}