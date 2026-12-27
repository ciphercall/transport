<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SectorWiseClosingStockResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            'stockId' => $this->stockId,

            'sectorId' => $this->sectorId,
            'sectorName' => $this->sector?->name,

            'productId' => $this->productId,
            'productName' => $this->product?->productName,

            'categoryId' => $this->categoryId,
            'categoryName' => $this->category?->name,

            'subCategoryId' => $this->subCategoryId,
            'subCategoryName' => $this->subCategory?->subCategoryName,

            'childCategoryId' => $this->childCategoryId,
            'childCategoryName' => $this->childCategory?->childCategoryName,

            'batchCount' => (int) $this->batchCount,
            'totalBalanceQty' => (float) $this->totalBalanceQty,
            'avgPrice' => (float) $this->avgPrice,
            'totalPrice' => (float) $this->totalPrice,

            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),
        ];
    }
}