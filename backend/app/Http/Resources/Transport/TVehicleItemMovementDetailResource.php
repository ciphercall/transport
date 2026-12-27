<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\InventorySerial;

class TVehicleItemMovementDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {


        $serials = InventorySerial::where('issued_vehicle_id', $this->movement->to_vehicle_id)
        ->where('product_id', $this->product_id)
        ->where('status', 'issued')
        ->orderBy('serial_no')
        ->pluck('serial_no');

        return [
            'id' => $this->id,
            'movement' => [
                'id' => $this->movement->id ?? null,
                'trx_code' => $this->movement->trx_code ?? null,
                'trx_type' => $this->movement->trx_type ?? null,
            ],
            'part_id' => $this->product_id,
            'part_type' => $this->part_type,
            'product' => [
                'id' => $this->product->id ?? null,
                // 'productName' => $this->product->productName ?? null,
                'part_name' => $this->product->productName ?? null,
                'shortName' => $this->product->shortName ?? null,
                'sizeOrWeight' => $this->product->sizeOrWeight ?? null,
            ],
            'subCategory' => [
                'id' => $this->subCategory->id ?? null,
                'subCategoryName' => $this->subCategory->subCategoryName ?? null,
            ],
            'childCategory' => [
                'id' => $this->childCategory->id ?? null,
                'childCategoryName' => $this->childCategory->childCategoryName ?? null,
            ],
            'qty' => $this->qty,
            'rQty' => $this->rQty,
            'unit_cost' => $this->unit_cost,
            'total_cost' => $this->total_cost,
            'batchNo' => $this->batch_no,
            // 'serialId' => $this->serial_id,
            'maintenancePart' => [
                'id' => $this->maintenancePart->id ?? null,
                'part_id' => $this->maintenancePart->part_id ?? null,
                'part_name' => $this->maintenancePart->part_name ?? null,
                'part_type' => $this->maintenancePart->part_type ?? null,
            ],
            'remarks' => $this->remarks,
            'serial_no' => $serials,

        ];
    }
}
