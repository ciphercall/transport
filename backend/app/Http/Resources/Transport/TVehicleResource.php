<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'tVehicleNo'       => $this->tVehicleNo,
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            // 'vehicleTypeId'            => $this->vehicleTypeId,
            'vehicleType' => [
                'id' => $this->vehicleType->id ?? null,
                'name' => $this->vehicleType->name ?? null,
            ],
            'driver' => [
                'id' => optional($this->driver)->id ?? null,
                'employeeId' => optional($this->driver)->employeeId ?? null,
                'employeeName' => optional($this->driver)->employeeName ?? null,
            ],
            'helper' => [
                'id' => optional($this->helper)->id ?? null,
                'employeeId' => optional($this->helper)->employeeId ?? null,
                'employeeName' => optional($this->helper)->employeeName ?? null,
            ],
            'rent'         => $this->rent,
            'gpsDeviceId'    => $this->gpsDeviceId,
            'vehicleModelId'   => $this->vehicleModelId,
            'vehicleSize'      => $this->vehicleSize,
            'vehicleCc'      => $this->vehicleCc,
            'purchaseDate'     => optional($this->purchaseDate)->format('Y-m-d'),
            'regNo'            => $this->regNo,
            'numberPlate'      => $this->numberPlate,
            'chassisNumber'    => $this->chassisNumber,
            'engineNo'         => $this->engineNo,
            'color'            => $this->color,
            'tyreSize'            => $this->tyreSize,
            'ownership'        => $this->ownership,
            'simNumber'        => $this->simNumber,
            'bodyType'        => $this->bodyType,
            'capacity'         => $this->capacity,
            'capacityUnit'     => $this->capacityUnit,
            'fuelType'         => $this->fuelType,
            'fuelTankCapacity'         => $this->fuelTankCapacity,
            'odometerUnit'  => $this->odometerUnit,
            'currentOdometer'  => $this->currentOdometer,
            'totalKm'   => (float) ($this->totalKm ?? 0),
            'totalExp'  => (float) ($this->totalExp ?? 0),
            'totalFuel' => (float) ($this->totalFuel ?? 0),
            'fuelTypeDetails' => $this->fuelTypeDetails,
            'notes' => $this->notes,
            'crBy' => $this->createdBy ? $this->createdBy->name : null,
            'appBy' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'           => $this->status,
            'created_at'       => $this->created_at?->format('Y-m-d H:i:s'),

            'vehicleTripFinancialSummary' => $this->vehicleTripFinancialSummary
    ?? [
        ['label' => 'Trip Bill', 'value' => 0],
        ['label' => 'Project Expense', 'value' => 0],
        ['label' => 'Maintenance Cost', 'value' => 0],
        ['label' => 'Trip Cost', 'value' => 0],
        ['label' => 'Fuel Cost', 'value' => 0],
        ['label' => 'Driver Bill', 'value' => 0],
        ['label' => 'Balance', 'value' => 0],
    ],
        ];
    }
}