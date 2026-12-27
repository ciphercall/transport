<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class FuelIssueLastFiveResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'          => $this->id,
            'issue_date'  => $this->issue_date,
            'quantity'    => (float) $this->quantity,
            'unit_price'  => (float) $this->unit_price,
            'total_cost'  => (float) $this->total_cost,
            'odometer'    => $this->odometer,
            'issue_type'  => $this->issue_type,
            'remarks'     => $this->remarks,
            'status'      => $this->status,
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
                'sectorCode' => $this->sector->sectorCode ?? null,
            ],
            'fuel' => [
                'id'        => $this->fuel->id ?? null,
                'fuel_name' => $this->fuel->fuel_name ?? null,
            ],
            'vehicle' => [
                'id'        => $this->vehicle->id ?? null,
                'tVehicleNo'=> $this->vehicle->tVehicleNo ?? null,
            ],

            'created_at'  => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
