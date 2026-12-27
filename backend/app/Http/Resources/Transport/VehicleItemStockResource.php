<?php

namespace App\Http\Resources\Transport;


use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VehicleItemStockResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'companyId' => $this->company_id,
            'vehicleId' => $this->vehicle_id,
            'categoryId' => $this->category_id,
            'subCategoryId' => $this->sub_category_id,
            'childCategoryId' => $this->child_category_id,
            'productId' => $this->product_id,

            'usageType' => $this->usage_type,
            'qty' => (float) $this->qty,
            'unitCost' => $this->unitCost !== null ? (float) $this->unitCost : null,
            'batchNo' => $this->batchNo,
            'status' => $this->status,

            'company' => $this->whenLoaded('company'),
            'vehicle' => $this->whenLoaded('vehicle'),
            'product' => $this->whenLoaded('product'),
            'category' => $this->whenLoaded('category'),
            'subCategory' => $this->whenLoaded('subCategory'),
            'childCategory' => $this->whenLoaded('childCategory'),

            'createdAt' => optional($this->created_at)->toDateTimeString(),
            'updatedAt' => optional($this->updated_at)->toDateTimeString(),
        ];
    }
}
