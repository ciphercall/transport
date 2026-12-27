<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleTypeResource extends JsonResource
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
            // 'name' => $this->name,
            'vehicleType' => [
                'id' => $this->vehicleType->id ?? null,
                'name' => $this->vehicleType->name ?? null,
            ],
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'product' => [
                'id' => $this->product->id ?? null,
                'productName' => $this->product->productName ?? null,
                'shortName' => $this->product->shortName ?? null,
                'sizeOrWeight' => $this->product->sizeOrWeight ?? null,
            ],
            'qty' => $this->qty,
            'batch_no' => $this->batch_no,
        ];
    }
}