<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripFuelDetailResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'voucher_no' => $this->voucher_no,
            'trip_id' => $this->trip_id,

            'trip' => [
                'id' => $this->trip?->id,
                'tripTitle' => $this->trip?->tripTitle,
                'trip_code' => $this->trip?->trip_code,
            ],

            'vehicle_id' => $this->vehicle_id,
            'vehicle' => [
                'id' => $this->vehicle?->id,
                'tVehicleNo' => $this->vehicle?->tVehicleNo,
                'numberPlate' => $this->vehicle?->numberPlate,
            ],

            'driver_id' => $this->driver_id,
            'driver' => [
                'id' => $this->driver?->id,
                'employeeId' => $this->driver?->employeeId,
                'employeeName' => $this->driver?->employeeName,
            ],

            'head_id' => $this->head_id,
            'account_head' => [
                'id' => $this->accountLedgerName?->id,
                'name' => $this->accountLedgerName?->name,
            ],

            'fuel_id' => $this->fuel_id,
            'fuel' => [
                'id' => $this->fuel->id ?? null,
                'fuel_name' => $this->fuel->fuel_name ?? null,
            ],

            'settlement_id' => $this->settlement_id,
            'settlement' => [
                'id' => $this->settlement->id ?? null,
                'advance_amount' => $this->settlement->advance_amount ?? null,
            ],

            'fuel_date' => $this->fuel_date ? $this->fuel_date->format('Y-m-d') : null,
            'fuel_qty' => (float) $this->fuel_qty,
            'unit_price' => (float) $this->unit_price,
            'total_amount' => (float) $this->total_amount,
            'odometer' => (float) $this->odometer,
            'source_type' => $this->source_type,
            'payment_source' => $this->payment_source,

            'note' => $this->note,
            'status' => $this->status,

            'crBy' => $this->creator?->name,
            'appBy' => $this->approver?->name,

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'settled_at' => $this->settled_at,
        ];
    }
}
