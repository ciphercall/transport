<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventorySerialResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'                => $this->id,
            'serial_no'         => $this->serial_no,
            'barcode_no'        => $this->barcode_no,
            'batch_id'          => $this->batch_id,
            'product' => [
                'id' => $this->product->id ?? null,
                'productName' => $this->product->productName ?? null,
                'sizeOrWeight' => $this->product->sizeOrWeight ?? null,
            ],
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
                'description' => $this->sector->description ?? null,

            ],
            'vehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],
            'purchase_date'     => $this->purchase_date,
            'activation_date'   => $this->activation_date,
            'expiry_date'       => $this->expiry_date,
            'status'            => $this->status,
            'warranty_claim_id' => $this->warranty_claim_id,
            'created_at'        => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}