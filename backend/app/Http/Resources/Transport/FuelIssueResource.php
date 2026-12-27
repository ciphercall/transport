<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FuelIssueResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        return [
            'id'            => $this->id,
            // 'fuel_name'     => $this->fuel_name,
            'fuel' => [
                'id' => $this->fuel->id ?? null,
                'fuel_name' => $this->fuel->fuel_name ?? null,
            ],
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'trip' => [
                'id' => $this->trip->id ?? null,
                'tripTitle' => $this->trip->tripTitle ?? null,
                'trip_code' => $this->trip->trip_code ?? null,
            ],
            'product' => [
                'id' => $this->product->id ?? null,
                'productName' => $this->product->productName ?? null,
                'sizeOrWeight' => $this->product->sizeOrWeight ?? null,
                'shortName' => $this->product->shortName ?? null,
            ],
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
                'sectorCode' => $this->sector->sectorCode ?? null,
            ],
            'vehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],
            'employee' => [
                'id' => optional($this->employee)->id,
                'employeeId' => optional($this->employee)->employeeId,
                'employeeName' => optional($this->employee)->employeeName,
            ],
            'ledgerName' => [
                'id' => $this->ledgerName->id ?? null,
                'name' => $this->ledgerName->name ?? null,
            ],
            'issue_date'    => $this->issue_date,
            'issue_voucher' => $this->issue_voucher,
            'quantity'      => $this->quantity,
            'unit_price'    => $this->unit_price,
            'total_cost'    => $this->total_cost,
            'odometer'      => $this->odometer,
            'issue_type'    => $this->issue_type,
            'remarks'       => $this->remarks,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'        => $this->status,
            'created_at'    => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}