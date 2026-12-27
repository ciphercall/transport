<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'productId' => $this->productId,
            'productName' => $this->productName,
            'productType' => $this->productType,
            'sn' => $this->sn ?? null,
            'qrCode' => $this->qrCode ?? null,
            'assetType' => $this->assetType ?? null,
            'isSaleAble' => $this->isSaleAble ?? null,
            'usage_type' => $this->usage_type ?? null,
            'is_consumable' => $this->is_consumable ?? null,
            'batchNo' => $this->batchNo ?? null,
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'category' => [
                'id' => $this->category->id ?? null,
                'name' => $this->category->name ?? null,
            ],
            'subCategory' => [
                'id' => $this->subCategory->id ?? null,
                'subCategoryName' => $this->subCategory->subCategoryName ?? null,
            ],
            'childCategory' => [
                'id' => $this->childCategory->id ?? null,
                'childCategoryName' => $this->childCategory->childCategoryName ?? null,
            ],
            'unit' => [
                'id' => $this->unit->id ?? null,
                'name' => $this->unit->name ?? null,
            ],
            'brand' => [
                'id' => $this->brand->id ?? null,
                'name' => $this->brand->name ?? null,
            ],
            'image' =>$this->image ? config('app.url') . "/" . config('imagepath.product') . $this->image : asset('images/blank-image.png'),
            'basePrice' => $this->basePrice,
            'sizeOrWeight' => $this->sizeOrWeight,
            'shortName' => $this->shortName,
            'oldProductName' => $this->oldProductName ?? null,
            'depreciationGrade' => (float) ($this->depreciationGrade ?? 0),
            'oldProductId' => $this->oldProductId,
            // 'addBrandName' => $this->addBrandName,
            'productForm' => $this->productForm,
            'warranty' => $this->warranty,
            'minStock' => $this->minStock,
            'description' => $this->description,
            'crBy' => $this->createdBy ? $this->createdBy->name : null,
            'appBy' => $this->approvedBy ? $this->approvedBy->name : null,
            'status' => $this->status,
            'inventoryLedgerId' => $this->inventoryLedgerId ?? null,
            'expenseLedgerId' => $this->expenseLedgerId ?? null,
            'salesLedgerId' => $this->salesLedgerId ?? null,
            'cogsLedgerId' => $this->cogsLedgerId ?? null,
            'assetLedgerId' => $this->assetLedgerId ?? null,
        ];
    }
}
