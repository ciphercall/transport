<?php

namespace App\Http\Resources\Transport;


use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleFuelBalanceResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,

            'vehicleId' => $this->vehicle_id,
            'fuelId'    => $this->fuel_id,

            'vehicle' => [
                'id'          => $this->vehicle_id,
                'tVehicleNo'  => $this->vehicle_no ?? null,
                'numberPlate' => $this->number_plate ?? null,
            ],

            'currentQty'  => (float) $this->current_qty,
            'avgRate'     => (float) $this->avg_rate,
            'totalValue'  => (float) $this->total_value,

            'lastTripId'                 => $this->last_trip_id,
            'lastIssueId'                => $this->last_issue_id,
            'lastExternalFuelDetailId'   => $this->last_external_fuel_detail_id,

            'status'     => $this->status,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}