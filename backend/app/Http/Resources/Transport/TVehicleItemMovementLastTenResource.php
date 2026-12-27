<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleItemMovementLastTenResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            'movement' => [
                'id'       => $this->movement->id ?? null,
                'trxCode'  => $this->movement->trx_code ?? null,
                'trxType'  => $this->movement->trx_type ?? null,
                'trxDate'  => !empty($this->movement?->trx_date)
                    ? date('Y-m-d', strtotime($this->movement->trx_date))
                    : null,
                'status'   => $this->movement->status ?? null,
            ],

            'fromVehicle' => [
                'id'         => $this->movement->fromVehicle->id ?? null,
                'tVehicleNo' => $this->movement->fromVehicle->tVehicleNo ?? null,
            ],

            'toVehicle' => [
                'id'         => $this->movement->toVehicle->id ?? null,
                'tVehicleNo' => $this->movement->toVehicle->tVehicleNo ?? null,
            ],

            'product' => [
                'id'         => $this->product->id ?? null,
                'productName'=> $this->product->productName ?? null,
                'shortName'  => $this->product->shortName ?? null,
            ],

            'qty'        => $this->qty,
            'unit_cost'  => $this->unit_cost,
            'total_cost' => $this->total_cost,
            'batch_no'   => $this->batch_no,
            'remarks'    => $this->remarks,
            'created_at' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
