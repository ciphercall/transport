<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\SectorWiseClosingStockResource;
use App\Models\SectorWiseClosingStock;
use App\Services\SectorWiseClosingStockService;
use Illuminate\Http\Request;

class SectorWiseClosingStockController extends Controller
{

    public function index(Request $request, SectorWiseClosingStockService $service)
    {
        $validated = $request->validate([
            'sectorId' => ['nullable', 'integer'],
            'productId' => ['nullable', 'integer'],
            'categoryId' => ['nullable', 'integer'],
            'subCategoryId' => ['nullable', 'integer'],
            'childCategoryId' => ['nullable', 'integer'],
            'search' => ['nullable', 'string', 'max:150'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:500'],
        ]);

        // latest data sync before showing report
        $service->sync(
            $validated['sectorId'] ?? null,
            $validated['productId'] ?? null,
            $validated['childCategoryId'] ?? null
        );

        $query = SectorWiseClosingStock::with([
            'sector:id,name',
            'product:id,productName',
            'category:id,name',
            'subCategory:id,subCategoryName',
            'childCategory:id,childCategoryName',
            'stock:id,batchNo,trDate,closing,unitCost',
        ]);

        if ($request->filled('sectorId')) {
            $query->where('sectorId', $request->sectorId);
        }

        if ($request->filled('productId')) {
            $query->where('productId', $request->productId);
        }

        if ($request->filled('categoryId')) {
            $query->where('categoryId', $request->categoryId);
        }

        if ($request->filled('subCategoryId')) {
            $query->where('subCategoryId', $request->subCategoryId);
        }

        if ($request->filled('childCategoryId')) {
            $query->where('childCategoryId', $request->childCategoryId);
        }

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->whereHas('sector', function ($sq) use ($search) {
                    $sq->where('name', 'ILIKE', "%{$search}%");
                })
                ->orWhereHas('product', function ($pq) use ($search) {
                    $pq->where('productName', 'ILIKE', "%{$search}%");
                });
            });
        }

        $limit = (int) ($request->limit ?? 50);

        $data = $query
            ->orderBy('sectorId')
            ->orderBy('productId')
            ->paginate($limit);

        return response()->json([
            'message' => 'Success!',
            'data' => SectorWiseClosingStockResource::collection($data),
            'meta' => [
                'total' => $data->total(),
                'current_page' => $data->currentPage(),
                'last_page' => $data->lastPage(),
                'per_page' => $data->perPage(),
            ],
        ]);
    }


    public function sync(Request $request, SectorWiseClosingStockService $service)
    {
        $validated = $request->validate([
            'sectorId' => ['nullable', 'integer'],
            'productId' => ['nullable', 'integer'],
            'childCategoryId' => ['nullable', 'integer'],
        ]);

        $result = $service->sync(
            $validated['sectorId'] ?? null,
            $validated['productId'] ?? null,
            $validated['childCategoryId'] ?? null
        );

        return response()->json([
            'message' => $result['message'],
            'synced' => $result['synced'],
        ]);
    }

}