<?php

namespace App\Services;

use App\Models\SectorWiseClosingStock;
use Illuminate\Support\Facades\DB;

class SectorWiseClosingStockService
{
    public function sync(
        ?int $sectorId = null,
        ?int $productId = null,
        ?int $childCategoryId = null
    ): array {
        $rows = DB::table('feed_stocks as fs')
            ->selectRaw('
                MAX(fs.id) as "stockId",
                fs."sectorId" as "sectorId",
                fs."productId" as "productId",
                MAX(fs."categoryId") as "categoryId",
                MAX(fs."subCategoryId") as "subCategoryId",
                MAX(fs."childCategoryId") as "childCategoryId",
                COUNT(DISTINCT NULLIF(fs."batchNo", \'\'))::int as "batchCount",
                COALESCE(SUM(COALESCE(fs."closing", 0)), 0) as "totalBalanceQty",
                COALESCE(SUM(COALESCE(fs."closing", 0) * COALESCE(fs."unitCost", 0)), 0) as "totalPrice"
            ')
            ->whereNull('fs.deleted_at')
            ->when($sectorId, fn ($q) => $q->where('fs.sectorId', $sectorId))
            ->when($productId, fn ($q) => $q->where('fs.productId', $productId))
            ->when($childCategoryId, fn ($q) => $q->where('fs.childCategoryId', $childCategoryId))
            ->groupBy('fs.sectorId', 'fs.productId')
            ->get();

        if ($rows->isEmpty()) {
            return [
                'synced' => 0,
                'message' => 'No stock data found for sync.',
            ];
        }

        $now = now();

        $payload = $rows->map(function ($row) use ($now) {
            $totalQty = (float) $row->totalBalanceQty;
            $totalPrice = (float) $row->totalPrice;

            return [
                'stockId' => $row->stockId,
                'sectorId' => $row->sectorId,
                'productId' => $row->productId,
                'categoryId' => $row->categoryId,
                'subCategoryId' => $row->subCategoryId,
                'childCategoryId' => $row->childCategoryId,
                'batchCount' => (int) $row->batchCount,
                'totalBalanceQty' => round($totalQty, 2),
                'totalPrice' => round($totalPrice, 2),
                'avgPrice' => $totalQty > 0 ? round($totalPrice / $totalQty, 4) : 0,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        })->toArray();

        SectorWiseClosingStock::upsert(
            $payload,
            ['sectorId', 'productId'],
            [
                'stockId',
                'categoryId',
                'subCategoryId',
                'childCategoryId',
                'batchCount',
                'totalBalanceQty',
                'avgPrice',
                'totalPrice',
                'updated_at',
            ]
        );

        return [
            'synced' => count($payload),
            'message' => 'Sector wise closing stock synced successfully.',
        ];
    }
}