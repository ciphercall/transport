<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductMiniResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\SubCategory;
use Illuminate\Http\Request;
use App\Models\UserActivity;
use App\Traits\UploadAble;
use App\Services\FeedStockService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use App\Models\TVehicleMaintenancePart;


class ProductController extends Controller
{


    protected $feedStockService;

    public function __construct( FeedStockService $feedStockService)
    {
        $this->feedStockService = $feedStockService;
    }

    use  UploadAble;

    public function index(Request $request)
     {

      $productId = $request->productId ?? null;
      $productName = $request->productName ?? null;
      $categoryId = $request->categoryId ?? null;
      $subCategoryId = $request->subCategoryId ?? null;
      $childCategoryId = $request->childCategoryId ?? null;
      $status = $request->status ?? null;


      $query = Product::query();

      // Filter by productId
         if ($productId) {
        $query->where('productId', 'LIKE', '%' . $productId . '%');
      }

      //Filter by productName
      if ($productName) {
        $query->orWhere('productName', 'LIKE', '%' . $productName . '%');
      }


      // Filter by categoryId
      if ($categoryId) {
        $query->where('categoryId', $categoryId);
      }


      // Filter by subCategoryId
      if ($subCategoryId) {
        $query->where('subCategoryId', $subCategoryId);
      }

      // Filter by childCategoryId
      if ($childCategoryId) {
        $query->where('childCategoryId', $childCategoryId);
      }

      // Filter by status
      if ($status) {
        $query->where('status', $status);
      }

      // Fetch products with eager loading of related data
      $products = $query->latest()->get();

      // Check if any products found
      if ($products->isEmpty()) {
        return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
      }

      // Use the ProductResource to transform the data
      $transformedProducts = ProductResource::collection($products);

      // Return products transformed with the resource
      return response()->json([
        'message' => 'Success!',
        'data' => $transformedProducts
      ], 200);
    }

    public function store000(Request $request)
      {
          try {
              DB::beginTransaction();

              $lastId = Product::max('id') ?? 0;
              $nextId = $lastId + 1;
              $formatted = str_pad($nextId, 4, '0', STR_PAD_LEFT);

              // Subcategory prefix
              $subPrefix = '';
              if ($request->subCategoryId) {
                  $sub = SubCategory::find($request->subCategoryId);
                  if ($sub && $sub->sPrefix) {
                      $subPrefix = $sub->sPrefix;
                  }
              }

              //  Final productId
            //   $finalProductId = $formatted . $subPrefix;
              $finalProductId = $subPrefix . '-' . $formatted;

              // Concurrent check
              $exists = Product::where('productId', $finalProductId)->exists();
              if ($exists) {
                  $lastId = Product::max('id') ?? 0;
                  $nextId = $lastId + 1;
                  $formatted = str_pad($nextId, 4, '0', STR_PAD_LEFT);
                  $finalProductId = $formatted . $subPrefix;
              }

              //  Save Product
              $product = new Product();
              $product->productId = $finalProductId; // fixed
              $product->productName = $request->productName;
              $product->productType = $request->productType;
            //   $product->sn = $request->sn;
              $product->sn = $request->sn ?? false;
            //   $product->qrCode = $request->qrCode;
              $product->qrCode = $request->qrCode ?? false;
              $product->assetType = $request->assetType;
              $product->isSaleAble = $request->isSaleAble ?? false;
              $product->usage_type = $request->usage_type;
              $product->is_consumable = $request->is_consumable ?? false;
              $product->batchNo = $request->batchNo ?? false;
              $product->companyId = $request->companyId;
              $product->categoryId = $request->categoryId;
              $product->subCategoryId = $request->subCategoryId;
              $product->childCategoryId = $request->childCategoryId;
              $product->unitId = $request->unitId;

              if ($request->hasFile('image')) {
                  $filename = $this->uploadOne($request->image, 300, 300, config('imagepath.product'));
                  $product->image = $filename;
              }

              $product->basePrice = $request->basePrice;
              $product->sizeOrWeight = $request->sizeOrWeight;
              $product->shortName = $request->shortName;
              $product->oldProductId = $request->oldProductId;
              $product->oldProductName = $request->oldProductName;
              $product->depreciationGrade = $request->depreciationGrade;
              $product->addBrandName = $request->addBrandName;

              $product->inventoryLedgerId = $request->inventoryLedgerId;
              $product->expenseLedgerId = $request->expenseLedgerId;
              $product->salesLedgerId = $request->salesLedgerId;
              $product->cogsLedgerId = $request->cogsLedgerId;
              $product->assetLedgerId = $request->assetLedgerId;

              $product->productForm = $request->productForm;
              $product->warranty = $request->warranty;
              $product->minStock = $request->minStock;
              $product->description = $request->description;
              $product->crBy = auth()->id();
              $product->status = 'approved';
              $product->save();

              // Log user activity
              UserActivity::create([
                  'user_id' => auth()->id(),
                  'module_name' => 'Product',
                  'message' => 'New Product created successfully',
                  'module_details' => json_encode([
                      'productId' => $finalProductId,
                      'productName' => $product->productName,
                  ]),
              ]);

              DB::commit();

              return response()->json([
                  'message' => 'Product created successfully',
                  'productId' => $finalProductId,
                  'data' => new ProductResource($product),
              ], 200);

          } catch (\Exception $e) {
              DB::rollBack();
              return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
          }
    }


    public function store(Request $request)
    {
        try {
            DB::beginTransaction();

            //  Save Product
            $product = new Product();

            // Temporary unique value until PostgreSQL creates the real primary key.
            $product->productId = 'TMP-' . \Illuminate\Support\Str::uuid()->toString();

            $product->productName = $request->productName;
            $product->productType = $request->productType;
          //   $product->sn = $request->sn;
            $product->sn = $request->sn ?? false;
          //   $product->qrCode = $request->qrCode;
            $product->qrCode = $request->qrCode ?? false;
            $product->assetType = $request->assetType;
            $product->isSaleAble = $request->isSaleAble ?? false;
            $product->usage_type = $request->usage_type;
            $product->is_consumable = $request->is_consumable ?? false;
            $product->batchNo = $request->batchNo ?? false;
            $product->companyId = $request->companyId;
            $product->categoryId = $request->categoryId;
            $product->subCategoryId = $request->subCategoryId;
            $product->childCategoryId = $request->childCategoryId;
            $product->unitId = $request->unitId;

            if ($request->hasFile('image')) {
                $filename = $this->uploadOne($request->image, 300, 300, config('imagepath.product'));
                $product->image = $filename;
            }

            $product->basePrice = $request->basePrice;
            $product->sizeOrWeight = $request->sizeOrWeight;
            $product->shortName = $request->shortName;
            $product->oldProductId = $request->oldProductId;
            $product->oldProductName = $request->oldProductName;
            $product->depreciationGrade = $request->depreciationGrade;
            $product->addBrandName = $request->addBrandName;

            $product->inventoryLedgerId = $request->inventoryLedgerId;
            $product->expenseLedgerId = $request->expenseLedgerId;
            $product->salesLedgerId = $request->salesLedgerId;
            $product->cogsLedgerId = $request->cogsLedgerId;
            $product->assetLedgerId = $request->assetLedgerId;

            $product->productForm = $request->productForm;
            $product->warranty = $request->warranty;
            $product->minStock = $request->minStock;
            $product->description = $request->description;
            $product->crBy = auth()->id();
            $product->status = 'approved';
            $product->save();

            $primaryId = (int) $product->id;

            if ($primaryId < 1 || $primaryId > 9999) {
                throw new \RuntimeException(
                    'Product ID limit exceeded. PYY0001 format supports IDs 1 to 9999.'
                );
            }

            $finalProductId = 'P'
                . now()->format('y')
                . str_pad((string) $primaryId, 4, '0', STR_PAD_LEFT);

            $exists = Product::query()
                ->where('productId', $finalProductId)
                ->where('id', '!=', $primaryId)
                ->exists();

            if ($exists) {
                throw new \RuntimeException(
                    "Generated product ID {$finalProductId} already exists."
                );
            }

            $product->productId = $finalProductId;
            $product->save();


            // Log user activity
            UserActivity::create([
                'user_id' => auth()->id(),
                'module_name' => 'Product',
                'message' => 'New Product created successfully',
                'module_details' => json_encode([
                    'productId' => $finalProductId,
                    'productName' => $product->productName,
                ]),
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Product created successfully',
                'productId' => $finalProductId,
                'data' => new ProductResource($product),
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
  }


    public function show($id)
    {
        $product = Product::find($id);

        if (!$product) {
          return response()->json(['message' => 'Product not found'], 404);
        }
        return new ProductResource($product);
    }


    public function update(ProductRequest $request, $id)
    {
        try {

          $product = Product::find($id);

          if (!$product) {
            return $this->sendError('Product not found.');
          }

          if ($request->hasFile('image')) {
            $filename = $this->uploadOne($request->image, 300, 300, config('imagepath.product'));
            $this->deleteOne(config('imagepath.product'), $product->image);
            $product->update(['image' => $filename]);
          } else {
            $productimg = Product::find($id);
            $product->image = $productimg->image;
          }
          $product->productName = $request->productName;
          $product->productType = $request->productType;
          $product->sn = $request->sn;
          $product->qrCode = $request->qrCode;
          $product->assetType = $request->assetType;
          $product->isSaleAble = $request->isSaleAble;
          $product->usage_type = $request->usage_type;
          $product->is_consumable = $request->is_consumable;
          $product->batchNo = $request->batchNo;
          $product->companyId = $request->companyId;
          $product->categoryId = $request->categoryId;
          $product->subCategoryId = $request->subCategoryId;
          $product->childCategoryId = $request->childCategoryId;
          $product->unitId = $request->unitId;
          $product->basePrice = $request->basePrice;
          $product->sizeOrWeight = $request->sizeOrWeight;
          $product->shortName = $request->shortName;
          $product->oldProductId = $request->oldProductId;
          $product->oldProductName = $request->oldProductName;
          $product->depreciationGrade = $request->depreciationGrade;
          $product->addBrandName = $request->addBrandName;
          $product->productForm = $request->productForm;

          $product->inventoryLedgerId = $request->inventoryLedgerId;
          $product->expenseLedgerId = $request->expenseLedgerId;
          $product->salesLedgerId = $request->salesLedgerId;
          $product->cogsLedgerId = $request->cogsLedgerId;
          $product->assetLedgerId = $request->assetLedgerId;

          $product->warranty = $request->warranty;
          $product->minStock = $request->minStock;
          $product->description = $request->description;
          $product->status = $request->status;

          $product->update();
          $userActivity = UserActivity::create([
            'user_id' => auth()->user()->id,
            'module_name' => 'Product',
            'message' => 'Product Updated Successfully!',
          ]);

          return response()->json([
            'message' => 'Product Updated successfully',
            'data' => new ProductResource($product),
          ], 200);
        } catch (\Exception $e) {
          // Handle the exception here
          return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
      }

      public function statusUpdate(Request $request, $id)
      {
        $product = Product::find($id);
        $product->status = $request->status;
        $product->appBy = auth()->id();

        $product->update();
        return response()->json([
          'message' => 'Product Status change successfully',
        ], 200);
      }

    public function destroy($id)
    {
        $product = Product::find($id);
        if (!$product) {
          return response()->json(['message' => 'Product not found'], 404);
        }

        if ($product->image) {
          $this->deleteOne(config('imagepath.product'), $product->image);
        }
        $userActivity = UserActivity::create([
            'user_id' => auth()->user()->id,
            'module_name' => 'Product',
            'message' => 'Product Deleted Successfully!',
          ]);
        $product->delete();
        return response()->json([
          'message' => 'Product deleted successfully',
        ], 200);
      }

   //product,unit,category join
public function getProList()
{
    $proList = Product::where('status', 'approved')
        ->with(['unit:id,name', 'category:id,name'])
        ->select('id', 'productName', 'unitId', 'categoryId','shortName','batchNo')
        ->get();

    $proList->transform(function ($product) {
        $product->name = $product->unit->name ?? null;
        unset($product->unit);
        return $product;
    });

    return response()->json([
        'data' => $proList
    ], 200);
}

public function getProCateList()
{
    // Fetch products with related category, subcategory, and child category details
    $proCateList = Product::where('status', 'approved')
        ->with([
            'category' => function ($query) {
                $query->where('status', 'active');
            },
            'subCategory' => function ($query) {
                $query->where('status', 'active');
            },
            'childCategory' => function ($query) {
                $query->where('status', 'active');
            }
        ])
        ->select('id', 'productName', 'categoryId', 'subCategoryId', 'childCategoryId')
        ->get();

    // Group products by categoryId
    $groupedProducts = $proCateList->groupBy('categoryId')->map(function ($products, $categoryId) {
        return [
            'categoryId' => $categoryId,
            'categoryName' => $products->first()->category->name ?? null,
            'products' => $products->map(function ($product) {
                return [
                    'id' => $product->id,
                    'productName' => $product->productName,
                    'sub_category' => [
                        'id' => $product->subCategory->id ?? null,
                        'subCategoryName' => $product->subCategory->subCategoryName ?? null
                    ],
                    'child_category' => [
                        'id' => $product->childCategory->id ?? null,
                        'childCategoryName' => $product->childCategory->childCategoryName ?? null
                    ]
                ];
            }),
        ];
    });

    // Return a JSON response
    return response()->json([
        'data' => $groupedProducts
    ], 200);
}

public function getProductsByChildCategory($id, Request $request) {
    $sectorId = $request->sectorId;

    // Get products by child category
    $products = Product::where('childCategoryId', $id)
                       ->where('status', 'approved')
                       ->select('id', 'productId', 'productName','sizeOrWeight','shortName')
                       ->get();

    // Get stock data from getProductStocksByChildCategory
    $stockData = $this->getProductStocksByChildCategory($sectorId, $id);

    // Map stocks to products by productId
    $productsWithStock = $products->map(function ($product) use ($stockData) {
        $stock = $stockData->firstWhere('productId', $product->id);

        // Add stock data if sectorId and childCategoryId match, else set to 0
        $product->closingBalance = $stock ? $stock->closingBalance : 0;
        $product->lockquantity = $stock ? $stock->lockquantity : 0;

        return $product;
    });

    return response()->json([
        'data' => $productsWithStock
    ], 200);
}

//
public function getProductStockByFilters($id, Request $request) {
    $sectorId = $request->sectorId;

    // Get products by child category and approved status
    $products = Product::where('childCategoryId', $id)
                       ->where('status', 'approved')
                       ->select('id', 'productId', 'productName', 'minStock','sizeOrWeight','shortName')
                       ->get();

    // Get stock data based on sectorId and childCategoryId
    $stockData = $this->getProductStocksByChildCategory($sectorId, $id);

    // Map products with stock data, if stock data is not found, set to 0
    $productsWithStock = $products->map(function ($product) use ($stockData) {
        // Find matching stock data for the current product
        $stock = $stockData->firstWhere('productId', $product->id);

        // Set stock details (closingBalance, lockquantity), defaulting to 0 if no stock data exists
        $product->closingBalance = $stock ? $stock->closingBalance : 0;
        $product->lockquantity = $stock ? $stock->lockquantity : 0;

        return $product;
    });

    // Return the data as JSON
    return response()->json([
        'data' => $productsWithStock
    ], 200);
}

//
// filtering childCategory to product
public function getChildCateProductApproveList()
{
    $childCateProList = Product::where('status', 'approved')
        ->with(['unit:id,name', 'childCategory:id,childCategoryName'])
        ->select('id', 'productName','sizeOrWeight','shortName', 'unitId', 'childCategoryId')
        ->get();

    $childCateProList->transform(function ($product) {
        $product->name = $product->unit->name ?? null;
        $product->childCategoryName = $product->childCategory->childCategoryName ?? null;
        $product->childCategoryId = $product->childCategory->id ?? null;
        unset($product->unit, $product->childCategory);

        return $product;
    });

    return response()->json([
        'data' => $childCateProList
    ], 200);
}

// filtering childCategory to product
// with serials filtering data


public function getSubCateProductApproveList(Request $request)
{
    $childCategoryId = $request->childCategoryId;
    $sectorId        = $request->sectorId;

    $isAuthorBy = filter_var($request->input('isAuthorBy', false), FILTER_VALIDATE_BOOLEAN);

    $products = Product::where('status', 'approved')

        ->when($childCategoryId, function ($q) use ($childCategoryId) {
            $q->where('childCategoryId', $childCategoryId);
        })

        ->with([
            'unit:id,name',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',

            /*
            |--------------------------------------------------------------------------
            | Stock load
            |--------------------------------------------------------------------------
            */
            'stocks' => function ($q) use ($sectorId) {
                $q->when($sectorId, function ($qq) use ($sectorId) {
                    $qq->where('sectorId', $sectorId);
                })
                ->with('sector:id,name')
                ->select(
                    'id',
                    'productId',
                    'closing',
                    'receiveQty',
                    'unitCost',
                    'batchNo',
                    'expDate',
                    'sectorId'
                )
                ->orderByDesc('id');
            },

            /*
            |--------------------------------------------------------------------------
            | Serial load
            |--------------------------------------------------------------------------
            */
            'serials' => function ($q) use ($sectorId) {
                $q->where('status', 'in_stock')
                    ->when($sectorId, function ($qq) use ($sectorId) {
                        $qq->where('sector_id', $sectorId);
                    })
                    ->with('sector:id,name')
                    ->select(
                        'id',
                        'product_id',
                        'serial_no',
                        'barcode_no',
                        'batch_id',
                        'sector_id',
                        'status'
                    )
                    ->orderBy('batch_id')
                    ->orderBy('serial_no');
            },
        ])

        ->select(
            'id',
            'productName',
            'shortName',
            'sizeOrWeight',
            'sn',
            'unitId',
            'categoryId',
            'subCategoryId',
            'childCategoryId'
        )
        ->get();

    $productIds = $products->pluck('id')->values()->all();

    /*
    |--------------------------------------------------------------------------
    | Open maintenance pending quantity
    |--------------------------------------------------------------------------
    */
    $openParts = TVehicleMaintenancePart::query()
        ->join(
            't_vehicle_maintenance_jobs as j',
            'j.id',
            '=',
            't_vehicle_maintenance_parts.maintenance_job_id'
        )
        ->whereIn('t_vehicle_maintenance_parts.part_id', $productIds)
        ->where('j.status', 'open')
        ->when($sectorId, function ($q) use ($sectorId) {
            $q->where('j.sector_id', $sectorId);
        })
        ->select(
            't_vehicle_maintenance_parts.part_id',
            't_vehicle_maintenance_parts.quantity',
            't_vehicle_maintenance_parts.batch_no'
        )
        ->get();

    /*
    |--------------------------------------------------------------------------
    | Pending map
    |--------------------------------------------------------------------------
    | key format: productId|batchNo
    */
    $pendingMap = [];

    foreach ($openParts as $part) {
        $batchNos = $part->batch_no;

        if (is_string($batchNos)) {
            $decoded = json_decode($batchNos, true);
            $batchNos = json_last_error() === JSON_ERROR_NONE ? $decoded : [$batchNos];
        }

        if (empty($batchNos)) {
            $batchNos = [];
        }

        if (!is_array($batchNos)) {
            $batchNos = [$batchNos];
        }

        foreach ($batchNos as $batchNo) {
            if ($batchNo === null || $batchNo === '') {
                continue;
            }

            $key = $part->part_id . '|' . $batchNo;

            if (!isset($pendingMap[$key])) {
                $pendingMap[$key] = 0;
            }

            $pendingMap[$key] += (float) $part->quantity;
        }
    }

    $products->transform(function ($p) use ($pendingMap) {

        $p->unitName          = $p->unit->name ?? null;
        $p->categoryName      = $p->category->name ?? null;
        $p->subCategoryName   = $p->subCategory->subCategoryName ?? null;
        $p->childCategoryName = $p->childCategory->childCategoryName ?? null;

        /*
        |--------------------------------------------------------------------------
        | All serial list first
        |--------------------------------------------------------------------------
        */
        $allSerialList = $p->serials
            ->map(function ($s) {
                return [
                    'id'              => $s->id,
                    'serial_no'       => $s->serial_no,
                    'barcode_no'      => $s->barcode_no,
                    'batch_id'        => $s->batch_id,
                    'status'          => $s->status,
                    'maintenanceMode' => false,
                    'sector' => [
                        'id'   => $s->sector->id ?? null,
                        'name' => $s->sector->name ?? null,
                    ],
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Serial count by batch
        |--------------------------------------------------------------------------
        */
        $serialCountByBatch = [];

        foreach ($allSerialList as $serial) {
            $batchId = $serial['batch_id'] ?? null;

            if ($batchId === null || $batchId === '') {
                continue;
            }

            if (!isset($serialCountByBatch[$batchId])) {
                $serialCountByBatch[$batchId] = 0;
            }

            $serialCountByBatch[$batchId]++;
        }

        /*
        |--------------------------------------------------------------------------
        | Raw stock list with batch-wise pending
        |--------------------------------------------------------------------------
        */
        $rawStockList = $p->stocks
            ->map(function ($s) use ($p, $pendingMap, $serialCountByBatch) {
                $batchNo = $s->batchNo;

                $originalClosing = (float) ($s->closing ?? 0);

                $key = $p->id . '|' . $batchNo;

                $pendingQty = (float) ($pendingMap[$key] ?? 0);

                $availableClosing = $originalClosing - $pendingQty;

                if ($availableClosing < 0) {
                    $availableClosing = 0;
                }

                $serialAvailableQty = (int) ($serialCountByBatch[$batchNo] ?? 0);

                /*
                |--------------------------------------------------------------------------
                | Serial product safety
                |--------------------------------------------------------------------------
                */
                if ($p->sn) {
                    $availableClosing = min($availableClosing, $serialAvailableQty);
                }

                return [
                    'id'                 => $s->id,
                    'batchNo'            => $batchNo,

                    // DB original stock
                    'originalClosing'    => $originalClosing,

                    // Open maintenance pending qty
                    'pendingQty'         => $pendingQty,

                    // Available stock after pending + serial safety
                    'lastClosingBalance' => $availableClosing,

                    // Frontend old field support
                    'closing'            => $availableClosing,

                    // Helper
                    'serialAvailableQty' => $serialAvailableQty,

                    'receiveQty'         => (float) ($s->receiveQty ?? 0),
                    'unitCost'           => (float) ($s->unitCost ?? 0),
                    'expDate'            => $s->expDate,
                    'sector' => [
                        'id'   => $s->sector->id ?? null,
                        'name' => $s->sector->name ?? null,
                    ],
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Filter valid stock batches
        |--------------------------------------------------------------------------

        */
        $stockList = $rawStockList
            ->filter(function ($row) use ($p) {
                if ((float) ($row['lastClosingBalance'] ?? 0) <= 0) {
                    return false;
                }

                if ($p->sn && (int) ($row['serialAvailableQty'] ?? 0) <= 0) {
                    return false;
                }

                return true;
            })
            ->values();

        $p->stockList = $stockList;

        /*
        |--------------------------------------------------------------------------
        | Valid batch list
        |--------------------------------------------------------------------------
        | SerialList o visible batch wise filter
        */
        $validBatchNos = $stockList
            ->pluck('batchNo')
            ->filter()
            ->values()
            ->all();

        $p->serialList = $allSerialList
            ->filter(function ($serial) use ($validBatchNos) {
                return in_array($serial['batch_id'], $validBatchNos, true);
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Product level total
        |--------------------------------------------------------------------------
        | Batch-wise design e product total = visible batch available sum.
        */
        $p->pendingQty = (float) $rawStockList->sum('pendingQty');

        $p->lastClosingBalance = (float) $stockList->sum('lastClosingBalance');

        if ($p->lastClosingBalance < 0) {
            $p->lastClosingBalance = 0;
        }

        $p->serialCount = $p->serialList->count();

        $p->serialMismatch = $p->sn
            ? ((float) $p->lastClosingBalance != (float) $p->serialCount)
            : false;

        unset(
            $p->unit,
            $p->category,
            $p->subCategory,
            $p->childCategory,
            $p->stocks,
            $p->serials
        );

        return $p;
    });

    return response()->json([
        'data' => $products,
        'isAuthorBy' => $isAuthorBy
    ], 200);
}

public function getSubCateProductApproveListUpdateM(Request $request)
{
    $childCategoryId = $request->childCategoryId;
    $sectorId        = $request->sectorId;

    /*
    |--------------------------------------------------------------------------
    | Current maintenance vehicle
    |--------------------------------------------------------------------------
    */
    $vehicleId = $request->vehicleId ?? $request->vehicle_id ?? null;

    $products = Product::where('status', 'approved')

        ->when($childCategoryId, function ($q) use ($childCategoryId) {
            $q->where('childCategoryId', $childCategoryId);
        })

        ->with([
            'unit:id,name',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',

            /*
            |--------------------------------------------------------------------------
            | Stock load
            |--------------------------------------------------------------------------
            | Latest stock first.
            */
            'stocks' => function ($q) use ($sectorId) {
                $q->when($sectorId, function ($qq) use ($sectorId) {
                    $qq->where('sectorId', $sectorId);
                })
                ->with('sector:id,name')
                ->select(
                    'id',
                    'productId',
                    'closing',
                    'receiveQty',
                    'unitCost',
                    'batchNo',
                    'expDate',
                    'sectorId'
                )
                ->orderByDesc('id');
            },

            /*
            |--------------------------------------------------------------------------
            | Serial load for UpdateM
            |--------------------------------------------------------------------------
            */
            'serials' => function ($q) use ($sectorId, $vehicleId) {
                $q->when($sectorId, function ($qq) use ($sectorId) {
                    $qq->where('sector_id', $sectorId);
                })
                ->where(function ($qq) use ($vehicleId) {
                    // available serial
                    $qq->where('status', 'in_stock');

                    // same vehicle reserved serial
                    if (!empty($vehicleId)) {
                        $qq->orWhere(function ($q2) use ($vehicleId) {
                            $q2->where('status', 'reserved')
                               ->where('issued_vehicle_id', $vehicleId);
                        });
                    }
                })
                ->with('sector:id,name')
                ->select(
                    'id',
                    'product_id',
                    'serial_no',
                    'barcode_no',
                    'batch_id',
                    'sector_id',
                    'status',
                    'issued_vehicle_id'
                )
                ->orderBy('batch_id')
                ->orderBy('serial_no');
            },
        ])

        ->select(
            'id',
            'productName',
            'shortName',
            'sizeOrWeight',
            'sn',
            'unitId',
            'categoryId',
            'subCategoryId',
            'childCategoryId'
        )
        ->get();

    $productIds = $products->pluck('id')->values()->all();

    /*
    |--------------------------------------------------------------------------
    | Open maintenance pending quantity
    |--------------------------------------------------------------------------
    */
    $openParts = TVehicleMaintenancePart::query()
        ->join(
            't_vehicle_maintenance_jobs as j',
            'j.id',
            '=',
            't_vehicle_maintenance_parts.maintenance_job_id'
        )
        ->whereIn('t_vehicle_maintenance_parts.part_id', $productIds)
        ->where('j.status', 'open')
        ->when($sectorId, function ($q) use ($sectorId) {
            $q->where('j.sector_id', $sectorId);
        })
        ->when($vehicleId, function ($q) use ($vehicleId) {
            $q->where('j.vehicle_id', '!=', $vehicleId);
        })
        ->select(
            't_vehicle_maintenance_parts.part_id',
            DB::raw('COALESCE(SUM(t_vehicle_maintenance_parts.quantity), 0) as pending_qty')
        )
        ->groupBy('t_vehicle_maintenance_parts.part_id')
        ->get();

    /*
    |--------------------------------------------------------------------------
    | Product wise pending map
    |--------------------------------------------------------------------------
    | key = productId
    */
    $pendingMap = [];

    foreach ($openParts as $part) {
        $pendingMap[(int) $part->part_id] = (float) $part->pending_qty;
    }

    $products->transform(function ($p) use ($pendingMap, $vehicleId) {

        $p->unitName          = $p->unit->name ?? null;
        $p->categoryName      = $p->category->name ?? null;
        $p->subCategoryName   = $p->subCategory->subCategoryName ?? null;
        $p->childCategoryName = $p->childCategory->childCategoryName ?? null;

        $p->stockList = $p->stocks->map(function ($s) {
            return [
                'id'         => $s->id,
                'batchNo'    => $s->batchNo,
                'closing'    => (float) ($s->closing ?? 0),
                'receiveQty' => (float) ($s->receiveQty ?? 0),
                'unitCost'   => (float) ($s->unitCost ?? 0),
                'expDate'    => $s->expDate,
                'sector' => [
                    'id'   => $s->sector->id ?? null,
                    'name' => $s->sector->name ?? null,
                ],
            ];
        })->values();

        // $latestClosing = (float) ($p->stocks->first()->closing ?? 0);
        $totalClosing = (float) $p->stocks->sum('closing');

        $pendingQty = (float) ($pendingMap[(int) $p->id] ?? 0);

        $p->pendingQty = $pendingQty;

        // $p->lastClosingBalance = $latestClosing - $pendingQty;
        $p->lastClosingBalance = $totalClosing - $pendingQty;

        if ($p->lastClosingBalance < 0) {
            $p->lastClosingBalance = 0;
        }

        $p->serialList = $p->serials
            ->map(function ($s) use ($vehicleId) {
                $isSelectedForThisMaintenance = strtolower((string) $s->status) === 'reserved'
                    && !empty($vehicleId)
                    && (int) $s->issued_vehicle_id === (int) $vehicleId;

                return [
                    'id'                => $s->id,
                    'serial_no'         => $s->serial_no,
                    'barcode_no'        => $s->barcode_no,
                    'batch_id'          => $s->batch_id,
                    'status'            => $s->status,
                    'issued_vehicle_id' => $s->issued_vehicle_id,
                    'maintenanceMode'   => $isSelectedForThisMaintenance,

                    'sector' => [
                        'id'   => $s->sector->id ?? null,
                        'name' => $s->sector->name ?? null,
                    ],
                ];
            })
            ->values();

        $p->serialCount = $p->serialList->count();

        $p->serialMismatch = $p->sn
            ? ((float) $p->lastClosingBalance != (float) $p->serialCount)
            : false;

        unset(
            $p->unit,
            $p->category,
            $p->subCategory,
            $p->childCategory,
            $p->stocks,
            $p->serials
        );

        return $p;
    });

    return response()->json([
        'data' => $products
    ], 200);
}

//maintenance pro list
public function getProductWiseChildCategoryApproveList000(Request $request)
{
    $products = Product::query()
        ->where('status', 'approved')
        ->with([
            'unit:id,name',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',
        ])
        ->select(
            'id',
            'productName',
            'shortName',
            'sizeOrWeight',
            'sn',
            'unitId',
            'categoryId',
            'subCategoryId',
            'childCategoryId'
        )
        ->orderBy('productName', 'asc')
        ->get()
        ->map(function ($p) {
            return [
                'id'                => $p->id,
                'productName'       => $p->productName,
                'shortName'         => $p->shortName,
                'sizeOrWeight'      => $p->sizeOrWeight,
                'sn'                => $p->sn,

                'unitId'            => $p->unitId,
                'unitName'          => $p->unit->name ?? null,

                'categoryId'        => $p->categoryId,
                'categoryName'      => $p->category->name ?? null,

                'subCategoryId'     => $p->subCategoryId,
                'subCategoryName'   => $p->subCategory->subCategoryName ?? null,

                'childCategoryId'   => $p->childCategoryId,
                'childCategoryName' => $p->childCategory->childCategoryName ?? null,
            ];
        });

    return response()->json([
        'data' => $products
    ], 200);
}

public function getProductWiseChildCategoryApproveList(Request $request)
{
    $childCategoryId = $request->childCategoryId;
    $sectorId        = $request->sectorId;
    $productId       = $request->productId;


    $products = Product::query()
        ->where('status', 'approved')

        ->when($productId, function ($q) use ($productId) {
            $q->where('id', $productId);
        })

        ->when(!$productId && $childCategoryId, function ($q) use ($childCategoryId) {
            $q->where('childCategoryId', $childCategoryId);
        })

        ->with([
            'unit:id,name',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',

            /*
            |--------------------------------------------------------------------------
            | Stock Load
            |--------------------------------------------------------------------------
            */
            'stocks' => function ($q) use ($sectorId) {
                $q->when($sectorId, function ($qq) use ($sectorId) {
                    $qq->where('sectorId', $sectorId);
                })
                ->with('sector:id,name')
                ->select(
                    'id',
                    'productId',
                    'closing',
                    'receiveQty',
                    'unitCost',
                    'batchNo',
                    'expDate',
                    'sectorId'
                )
                ->orderByDesc('id');
            },

            /*
            |--------------------------------------------------------------------------
            | Serial Load
            |--------------------------------------------------------------------------
            */
            'serials' => function ($q) use ($sectorId) {
                $q->where('status', 'in_stock')
                    ->when($sectorId, function ($qq) use ($sectorId) {
                        $qq->where('sector_id', $sectorId);
                    })
                    ->with('sector:id,name')
                    ->select(
                        'id',
                        'product_id',
                        'serial_no',
                        'barcode_no',
                        'batch_id',
                        'sector_id',
                        'status'
                    )
                    ->orderBy('batch_id')
                    ->orderBy('serial_no');
            },
        ])

        ->select(
            'id',
            'productName',
            'shortName',
            'sizeOrWeight',
            'sn',
            'unitId',
            'categoryId',
            'subCategoryId',
            'childCategoryId'
        )
        // ->orderBy('productName', 'asc')
        ->orderByDesc('id')
        ->get();

    $productIds = $products->pluck('id')->values()->all();

    /*
    |--------------------------------------------------------------------------
    | Open Maintenance Pending Quantity
    |--------------------------------------------------------------------------
    */
    $openParts = collect();

    if (!empty($productIds)) {
        $openParts = TVehicleMaintenancePart::query()
            ->join(
                't_vehicle_maintenance_jobs as j',
                'j.id',
                '=',
                't_vehicle_maintenance_parts.maintenance_job_id'
            )
            ->whereIn('t_vehicle_maintenance_parts.part_id', $productIds)
            ->where('j.status', 'open')
            ->when($sectorId, function ($q) use ($sectorId) {
                $q->where('j.sector_id', $sectorId);
            })
            ->select(
                't_vehicle_maintenance_parts.part_id',
                't_vehicle_maintenance_parts.quantity',
                't_vehicle_maintenance_parts.batch_no'
            )
            ->get();
    }

    /*
    |--------------------------------------------------------------------------
    | Pending Map
    |--------------------------------------------------------------------------
    | key format: productId|batchNo
    */
    $pendingMap = [];

    foreach ($openParts as $part) {
        $batchNos = $part->batch_no;

        if (is_string($batchNos)) {
            $decoded = json_decode($batchNos, true);
            $batchNos = json_last_error() === JSON_ERROR_NONE ? $decoded : [$batchNos];
        }

        if (empty($batchNos)) {
            $batchNos = [];
        }

        if (!is_array($batchNos)) {
            $batchNos = [$batchNos];
        }

        foreach ($batchNos as $batchNo) {
            if ($batchNo === null || $batchNo === '') {
                continue;
            }

            $key = $part->part_id . '|' . $batchNo;

            if (!isset($pendingMap[$key])) {
                $pendingMap[$key] = 0;
            }

            $pendingMap[$key] += (float) $part->quantity;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Product Transform
    |--------------------------------------------------------------------------
    */
    $products->transform(function ($p) use ($pendingMap) {

        $p->unitName          = $p->unit->name ?? null;
        $p->categoryName      = $p->category->name ?? null;
        $p->subCategoryName   = $p->subCategory->subCategoryName ?? null;
        $p->childCategoryName = $p->childCategory->childCategoryName ?? null;

        /*
        |--------------------------------------------------------------------------
        | All Serial List
        |--------------------------------------------------------------------------
        */
        $allSerialList = $p->serials
            ->map(function ($s) {
                return [
                    'id'              => $s->id,
                    'serial_no'       => $s->serial_no,
                    'barcode_no'      => $s->barcode_no,
                    'batch_id'        => $s->batch_id,
                    'status'          => $s->status,
                    'maintenanceMode' => false,
                    'sector' => [
                        'id'   => $s->sector->id ?? null,
                        'name' => $s->sector->name ?? null,
                    ],
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Serial Count By Batch
        |--------------------------------------------------------------------------
        */
        $serialCountByBatch = [];

        foreach ($allSerialList as $serial) {
            $batchId = $serial['batch_id'] ?? null;

            if ($batchId === null || $batchId === '') {
                continue;
            }

            if (!isset($serialCountByBatch[$batchId])) {
                $serialCountByBatch[$batchId] = 0;
            }

            $serialCountByBatch[$batchId]++;
        }

        /*
        |--------------------------------------------------------------------------
        | Raw Stock List With Batch Wise Pending
        |--------------------------------------------------------------------------
        */
        $rawStockList = $p->stocks
            ->map(function ($s) use ($p, $pendingMap, $serialCountByBatch) {
                $batchNo = $s->batchNo;

                $originalClosing = (float) ($s->closing ?? 0);

                $key = $p->id . '|' . $batchNo;

                $pendingQty = (float) ($pendingMap[$key] ?? 0);

                $availableClosing = $originalClosing - $pendingQty;

                if ($availableClosing < 0) {
                    $availableClosing = 0;
                }

                $serialAvailableQty = (int) ($serialCountByBatch[$batchNo] ?? 0);

                /*
                |--------------------------------------------------------------------------
                | Serial Product Safety
                |--------------------------------------------------------------------------
                */
                if ($p->sn) {
                    $availableClosing = min($availableClosing, $serialAvailableQty);
                }

                return [
                    'id'                 => $s->id,
                    'batchNo'            => $batchNo,

                    'originalClosing'    => $originalClosing,
                    'pendingQty'         => $pendingQty,

                    'lastClosingBalance' => $availableClosing,
                    'closing'            => $availableClosing,

                    'serialAvailableQty' => $serialAvailableQty,

                    'receiveQty'         => (float) ($s->receiveQty ?? 0),
                    'unitCost'           => (float) ($s->unitCost ?? 0),
                    'expDate'            => $s->expDate,

                    'sector' => [
                        'id'   => $s->sector->id ?? null,
                        'name' => $s->sector->name ?? null,
                    ],
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Valid Stock Batches
        |--------------------------------------------------------------------------
        */
        $stockList = $rawStockList
            ->filter(function ($row) use ($p) {
                if ((float) ($row['lastClosingBalance'] ?? 0) <= 0) {
                    return false;
                }

                if ($p->sn && (int) ($row['serialAvailableQty'] ?? 0) <= 0) {
                    return false;
                }

                return true;
            })
            ->values();

        $p->stockList = $stockList;

        /*
        |--------------------------------------------------------------------------
        | Valid Batch Nos
        |--------------------------------------------------------------------------
        */
        $validBatchNos = $stockList
            ->pluck('batchNo')
            ->filter()
            ->map(function ($v) {
                return (string) $v;
            })
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Visible Serial List
        |--------------------------------------------------------------------------
        */
        $p->serialList = $allSerialList
            ->filter(function ($serial) use ($validBatchNos) {
                return in_array((string) $serial['batch_id'], $validBatchNos, true);
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Product Level Total
        |--------------------------------------------------------------------------
        */
        $p->pendingQty = (float) $rawStockList->sum('pendingQty');

        $p->lastClosingBalance = (float) $stockList->sum('lastClosingBalance');

        if ($p->lastClosingBalance < 0) {
            $p->lastClosingBalance = 0;
        }

        $p->serialCount = $p->serialList->count();

        $p->serialMismatch = $p->sn
            ? ((float) $p->lastClosingBalance != (float) $p->serialCount)
            : false;

        unset(
            $p->unit,
            $p->category,
            $p->subCategory,
            $p->childCategory,
            $p->stocks,
            $p->serials
        );

        return $p;
    });

    return response()->json([
        'data' => $products
    ], 200);
}

// Feed Sales stock production ledgers api
public function getFeedProductsByChildCategory($id, Request $request) {
    $sectorId = $request->sectorId;

    // Get products by child category
    $products = Product::where('childCategoryId', $id)
                       ->where('status', 'approved')
                       ->select('id', 'productId', 'productName','sizeOrWeight','shortName','batchNo')
                       ->get();

    // Get stock data from getFeedProductStocksByChildCategory
    $stockData = $this->getFeedProductStocksByChildCategory($sectorId, $id);

    // Map stocks to products by productId
    $productsWithStock = $products->map(function ($product) use ($stockData) {
        $stock = $stockData->firstWhere('productId', $product->id);

        // Add stock data if sectorId and childCategoryId match, else set to 0
        $product->closingBalance = $stock ? $stock->closingBalance : 0;
        $product->lockquantity = $stock ? $stock->lockquantity : 0;

        return $product;
    });

    return response()->json([
        'data' => $productsWithStock
    ], 200);
}


private function getFeedProductStocksByChildCategory($sectorId, $childCategoryId) {
    return $this->feedStockService->getFeedLatestProductStocksByChildCategory($sectorId, $childCategoryId);
}


//category
public function getFeedProductsByCategory($id, Request $request)
{

    $sectorId = $request->query('sectorId');

    $products = Product::where('categoryId', $id)
        ->where('status', 'approved')
        ->select('id','productId','productName','sizeOrWeight','shortName','batchNo')
        ->get();


    $stockData = $this->getFeedProductStocksByCategory($sectorId, $id)->keyBy('productId');


    $productsWithStock = $products->map(function ($p) use ($stockData) {
        $stock = $stockData->get($p->id);
        $p->closingBalance = $stock->closingBalance ?? 0;
        $p->lockquantity   = $stock->lockquantity   ?? 0;
        return $p;
    });

    return response()->json(['data' => $productsWithStock], 200);
}
private function getFeedProductStocksByCategory($sectorId, $categoryId) {
    return $this->feedStockService->getFeedLatestProductStocksByCategory($sectorId, $categoryId);
}



//
public function getFeedProductStockByFilters($id, Request $request) {
    $sectorId = $request->sectorId;

    // Get products by child category and approved status
    $products = Product::where('childCategoryId', $id)
                       ->where('status', 'approved')
                       ->select('id', 'productId', 'productName', 'minStock','shortName','sizeOrWeight','batchNo')
                       ->get();

    // Get stock data based on sectorId and childCategoryId
    $stockData = $this->getFeedProductStocksByChildCategory($sectorId, $id);

    // Map products with stock data, if stock data is not found, set to 0
    $productsWithStock = $products->map(function ($product) use ($stockData) {
        // Find matching stock data for the current product
        $stock = $stockData->firstWhere('productId', $product->id);

        // Set stock details (closingBalance, lockquantity), defaulting to 0 if no stock data exists
        $product->closingBalance = $stock ? $stock->closingBalance : 0;
        $product->lockquantity = $stock ? $stock->lockquantity : 0;

        return $product;
    });

    // Return the data as JSON
    return response()->json([
        'data' => $productsWithStock
    ], 200);
}

public function getFeedCateProductStockByFilters($id, Request $request)
{
    $sectorId = $request->query('sectorId');
    $products = Product::where('categoryId', $id)
        ->where('status', 'approved')
        ->select('id','productId','productName','minStock','shortName','sizeOrWeight','batchNo')
        ->get();

    $stockData = $this->getFeedProductStocksByCategory($sectorId, $id)->keyBy('productId');

    $productsWithStock = $products->map(function ($p) use ($stockData) {
        $stock = $stockData->get($p->id);
        $p->closingBalance = $stock->closingBalance ?? 0;
        $p->lockquantity   = $stock->lockquantity   ?? 0;
        return $p;
    });

    return response()->json(['data' => $productsWithStock], 200);
}


//only feedCategory product show
public function getApprovedFeedProducts()
{
    try {
        $feedCategoryId = 5;  // Feed category ID


        $products = Product::where('categoryId', $feedCategoryId)
            ->where('status', 'approved')
            ->orderBy('id', 'asc')
            ->get(['id', 'productName', 'shortName','batchNo']);


        return response()->json(['data' => $products], 200);
    } catch (\Exception $e) {

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

//only chicksCategory product show
public function getApproveChicksProducts()
{
    try {
        $chicksCategoryId = 4;  // Chicks category ID


        $products = Product::where('categoryId', $chicksCategoryId)
            ->where('status', 'approved')
            ->orderBy('id', 'asc')
            ->get(['id', 'productName', 'shortName','batchNo']);


        return response()->json(['data' => $products], 200);
    } catch (\Exception $e) {

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}


// chicks Sales stock production ledgers api
public function getChicksProductsByChildCategory($id, Request $request) {
    $sectorId = $request->sectorId;

    // Get products by child category
    $products = Product::where('childCategoryId', $id)
                       ->where('status', 'approved')
                       ->select('id', 'productId', 'productName','sizeOrWeight','shortName','batchNo')
                       ->get();

    // Get stock data from getChicksProductStocksByChildCategory
    $stockData = $this->getChicksProductStocksByChildCategory($sectorId, $id);

    // Map stocks to products by productId
    $productsWithStock = $products->map(function ($product) use ($stockData) {
        $stock = $stockData->firstWhere('productId', $product->id);

        // Add stock data if sectorId and childCategoryId match, else set to 0
        $product->closingBalance = $stock ? $stock->closingBalance : 0;

        return $product;
    });

    return response()->json([
        'data' => $productsWithStock
    ], 200);
}


public function getChicksProductStockByFilters($id, Request $request) {
    $sectorId = $request->sectorId;

    // Get products by child category and approved status
    $products = Product::where('childCategoryId', $id)
                       ->where('status', 'approved')
                       ->select('id', 'productId', 'productName', 'minStock','shortName','sizeOrWeight','batchNo')
                       ->get();

    // Get stock data based on sectorId and childCategoryId
    $stockData = $this->getChicksProductStocksByChildCategory($sectorId, $id);

    // Map products with stock data, if stock data is not found, set to 0
    $productsWithStock = $products->map(function ($product) use ($stockData) {
        // Find matching stock data for the current product
        $stock = $stockData->firstWhere('productId', $product->id);

        // Set stock details (closingBalance, lockquantity), defaulting to 0 if no stock data exists
        $product->closingBalance = $stock ? $stock->closingBalance : 0;

        return $product;
    });

    // Return the data as JSON
    return response()->json([
        'data' => $productsWithStock
    ], 200);
}

public function getProductsWithCategory()
{
    $products = Cache::remember('approved_chicks_products', now()->addMinutes(30), function () {
        return Product::with(['category', 'subCategory', 'childCategory'])
            ->where('status', 'approved')
            ->where('categoryId', 4)
            ->get()
            ->map(function ($product) {
                return [
                    'id' => $product->id,
                    'productName' => $product->productName,
                    'shortName' => $product->shortName,
                    'basePrice' => $product->basePrice,
                    'categoryId' => $product->categoryId,
                    'categoryName' => optional($product->category)->name,
                    'subCategoryId' => $product->subCategoryId,
                    'subCategoryName' => optional($product->subCategory)->subCategoryName,
                    'childCategoryId' => $product->childCategoryId,
                    'childCategoryName' => optional($product->childCategory)->childCategoryName,
                ];
            });
    });

    return response()->json([
        'message' => 'Approved Chicks products fetched successfully (cached)',
        'data' => $products
    ]);
}


    //auto productId create
    public function getLatestProductId000()
    {
        try {
            $last = Product::query()
                ->select('id')
                ->orderByDesc('id')
                ->limit(1)
                ->value('id');

            $lastId = $last ? intval($last) : 0;
            $nextId = $lastId + 1;
            $formatted = str_pad($nextId, 4, '0', STR_PAD_LEFT);

            return response()->json(['nextId' => $formatted], 200);
        } catch (\Exception $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function getLatestProductId()
{
    try {
        $nextPrimaryId = ((int) (Product::query()->max('id') ?? 0)) + 1;

        if ($nextPrimaryId > 9999) {
            return response()->json([
                'status' => 'error',
                'message' => 'PYY0001 format supports product IDs only up to 9999.',
            ], 422);
        }

        $nextProductId = 'P'
            . now()->format('y')
            . str_pad((string) $nextPrimaryId, 4, '0', STR_PAD_LEFT);

        return response()->json([
            'nextId' => $nextProductId,
            'nextPrimaryId' => $nextPrimaryId,
        ], 200);

    } catch (\Throwable $e) {
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

//

public function getByChildCategory($childCategoryId)
{
    $products = Product::where('childCategoryId', $childCategoryId)
        ->latest()
        ->take(20)
        ->get();

    return response()->json([
        'data' => ProductMiniResource::collection($products)
    ], 200);
}


//new add

public function getByFChildCategory($childCategoryId)
{
    return response()->json(
        Product::where('childCategoryId', $childCategoryId)
            ->where('status', 'approved')
            ->select('id','productName','productId')
            ->orderBy('productName')
            ->get()
    );
}

//
public function getVehicleSubCateProductApproveList000(Request $request)
{
    $subCategoryId = $request->subCategoryId;
    $vehicleId     = $request->vehicleId;

    $products = Product::where('status', 'approved')

        ->when($subCategoryId, function ($q) use ($subCategoryId) {
            $q->where('subCategoryId', $subCategoryId);
        })

        ->when($vehicleId, function ($q) use ($vehicleId) {
            $q->whereHas('vehicleItemStocks', function ($qq) use ($vehicleId) {
                $qq->where('vehicle_id', $vehicleId)
                   ->where('status', 'active');
            });
        })

        ->with([
            'unit:id,name',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',

            'vehicleItemStocks' => function ($q) use ($vehicleId) {
                $q->where('status', 'active')
                  ->when($vehicleId, function ($qq) use ($vehicleId) {
                      $qq->where('vehicle_id', $vehicleId);
                  })
                  ->with('vehicle:id,tVehicleNo')
                  ->select(
                      'id',
                      'product_id',
                      'qty',
                      'unitCost',
                      'batchNo',
                      'vehicle_id',
                      'created_at',
                      'updated_at'
                  )
                  ->orderByDesc('id');
            },
        ])

        ->select(
            'id',
            'productName',
            'shortName',
            'sizeOrWeight',
            'sn',
            'unitId',
            'categoryId',
            'subCategoryId',
            'childCategoryId'
        )
        ->get();

    $products->transform(function ($p) {

        // Basic info
        $p->unitName          = $p->unit->name ?? null;
        $p->categoryName      = $p->category->name ?? null;
        $p->subCategoryName   = $p->subCategory->subCategoryName ?? null;
        $p->childCategoryName = $p->childCategory->childCategoryName ?? null;

        $p->lastClosingBalance = (float) (optional($p->vehicleItemStocks->first())->qty ?? 0);

        $p->stockList = $p->vehicleItemStocks->map(function ($s) {
            return [
                'batchNo'  => $s->batchNo,
                'closing' => $s->qty, //
                'unitCost' => $s->unitCost,
                'created_at' => $s->created_at,
                'updated_at' => $s->updated_at,
                'vehicle' => [
                    'id'   => $s->vehicle->id ?? null,
                    'tVehicleNo' => $s->vehicle->tVehicleNo ?? null,
                ],
            ];
        });

        unset(
            $p->unit,
            $p->category,
            $p->subCategory,
            $p->childCategory,
            $p->vehicleItemStocks
        );

        return $p;
    });

    return response()->json([
        'data' => $products
    ], 200);
}

public function getVehicleSubCateProductApproveList(Request $request)
{
    $childCategoryId = $request->childCategoryId;
    $vehicleId       = $request->vehicleId;

    $products = Product::where('status', 'approved')

        ->when($childCategoryId, function ($q) use ($childCategoryId) {
            $q->where('childCategoryId', $childCategoryId);
        })

        ->when($vehicleId, function ($q) use ($vehicleId) {
            $q->whereHas('vehicleItemStocks', function ($qq) use ($vehicleId) {
                $qq->where('vehicle_id', $vehicleId)
                   ->where('status', 'active');
            });
        })

        ->with([
            'unit:id,name',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',

            'vehicleItemStocks' => function ($q) use ($vehicleId) {
                $q->where('status', 'active')
                  ->when($vehicleId, function ($qq) use ($vehicleId) {
                      $qq->where('vehicle_id', $vehicleId);
                  })
                  ->with('vehicle:id,tVehicleNo')
                  ->select(
                      'id',
                      'product_id',
                      'qty',
                      'unitCost',
                      'batchNo',
                      'vehicle_id',
                      'created_at',
                      'updated_at'
                  )
                  ->orderByDesc('id');
            },
        ])

        ->select(
            'id',
            'productName',
            'shortName',
            'sizeOrWeight',
            'sn',
            'unitId',
            'categoryId',
            'subCategoryId',
            'childCategoryId'
        )
        ->get();

    $products->transform(function ($p) {

        // Basic info
        $p->unitName          = $p->unit->name ?? null;
        $p->categoryName      = $p->category->name ?? null;
        $p->subCategoryName   = $p->subCategory->subCategoryName ?? null;
        $p->childCategoryName = $p->childCategory->childCategoryName ?? null;

        $p->lastClosingBalance = (float) (optional($p->vehicleItemStocks->first())->qty ?? 0);

        $p->stockList = $p->vehicleItemStocks->map(function ($s) {
            return [
                'batchNo'    => $s->batchNo,
                'closing'    => $s->qty,
                'unitCost'   => $s->unitCost,
                'created_at' => $s->created_at,
                'updated_at' => $s->updated_at,
                'vehicle' => [
                    'id'         => $s->vehicle->id ?? null,
                    'tVehicleNo' => $s->vehicle->tVehicleNo ?? null,
                ],
            ];
        });

        unset(
            $p->unit,
            $p->category,
            $p->subCategory,
            $p->childCategory,
            $p->vehicleItemStocks
        );

        return $p;
    });

    return response()->json([
        'data' => $products
    ], 200);
}


// Fuels

// getApprovedFuelProducts sector with stocks
public function getApprovedFuelProducts00Main(Request $request)
{
    $request->validate([
        'sectorId'  => 'required|integer',
        'productId' => 'nullable|integer',
    ]);

    $fuelSubCategory = SubCategory::where('subCategoryName', 'Fuel')->first();

    if (!$fuelSubCategory) {
        return response()->json([
            'message' => 'Fuel sub category not found.'
        ], 404);
    }

    $data = DB::table('feed_stocks as s')
        ->join('products as p', 's.productId', '=', 'p.id')
        ->where('p.status', 'approved')
        ->where('p.subCategoryId', $fuelSubCategory->id)
        ->where('s.sectorId', $request->sectorId)
        ->when($request->filled('productId'), function ($q) use ($request) {
            $q->where('s.productId', $request->productId);
        })
        ->select(
            's.id as stock_id',
            's.productId',
            's.sectorId',
            's.closing',
            's.receiveQty',
            's.unitCost',
            's.batchNo',
            's.expDate',

            'p.id as id',
            'p.productId as product_code',
            'p.productName',
            'p.shortName',
            'p.sizeOrWeight',
            'p.unitId',
            'p.categoryId',
            'p.subCategoryId',
            'p.childCategoryId'
        )
        ->orderBy('p.productName', 'asc')
        ->orderByDesc('s.id')
        ->get()
        ->map(function ($row) {
            return [
                'id'              => $row->id,
                'productId'       => $row->product_code,
                'productName'     => $row->productName,
                'shortName'       => $row->shortName,
                'sizeOrWeight'    => $row->sizeOrWeight,
                'unitId'          => $row->unitId,
                'categoryId'      => $row->categoryId,
                'subCategoryId'   => $row->subCategoryId,
                'childCategoryId' => $row->childCategoryId,

                'stock' => [
                    'id'         => $row->stock_id,
                    'productId'  => $row->productId,
                    'sectorId'   => $row->sectorId,
                    'closing'    => $row->closing,
                    'receiveQty' => $row->receiveQty,
                    'unitCost'   => $row->unitCost,
                    'batchNo'    => $row->batchNo,
                    'expDate'    => $row->expDate,
                ],
            ];
        })
        ->values();

    return response()->json([
        'data' => $data
    ], 200);
}


// only products
public function getApprovedFuelProducts()
{
    $fuelSubCategory = SubCategory::where('subCategoryName', 'Fuel')->first();

    if (!$fuelSubCategory) {
        return response()->json([
            'message' => 'Fuel sub category not found.'
        ], 404);
    }

    $data = DB::table('products as p')
        ->where('p.status', 'approved')
        ->where('p.subCategoryId', $fuelSubCategory->id)
        ->select(
            'p.id',
            'p.productId as product_code',
            'p.productName',
            'p.shortName',
            'p.sizeOrWeight',
            'p.unitId',
            'p.categoryId',
            'p.subCategoryId',
            'p.childCategoryId'
        )
        ->orderBy('p.productName', 'asc')
        ->get()
        ->map(function ($row) {
            return [
                'value'           => $row->id,
                'label'           => $row->productName,
                'id'              => $row->id,
                'productId'       => $row->product_code,
                'productName'     => $row->productName,
                'shortName'       => $row->shortName,
                'sizeOrWeight'    => $row->sizeOrWeight,
                'unitId'          => $row->unitId,
                'categoryId'      => $row->categoryId,
                'subCategoryId'   => $row->subCategoryId,
                'childCategoryId' => $row->childCategoryId,
            ];
        })
        ->values();

    return response()->json([
        'data' => $data
    ], 200);
}

//
public function getFuelProducts()
{
    $fuelSubCategory = SubCategory::where('subCategoryName', 'Fuel')->first();

    if (!$fuelSubCategory) {
        return response()->json([
            'status' => false,
            'message' => 'Fuel subCategory not found'
        ], 404);
    }

    $products = Product::where('subCategoryId', $fuelSubCategory->id)
        ->where('status', 'approved')
        ->select('id', 'productName', 'productId')
        ->orderBy('productName', 'asc')
        ->get();

    return response()->json([
        'status' => true,
        'data' => $products
    ]);
}

}
