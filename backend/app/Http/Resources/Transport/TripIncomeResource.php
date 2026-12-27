<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripIncomeResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'              => $this->id,
            // 'trip_id'         => $this->trip_id,
            // 'customer_id'     => $this->customer_id,
            // 'vehicle_id'      => $this->vehicle_id,
            // 'vehicle_no'      => $this->vehicle?->tVehicleNo,
            // 'driver_id'       => $this->driver_id,
            'trip' => [
                'id' => $this->trip->id ?? null,
                'tripTitle' => $this->trip->tripTitle ?? null,
                'trip_code' => $this->trip->trip_code ?? null,
            ],
            'customer' => [
                'id' => $this->customer->id ?? null,
                'tradeName' => $this->customer->tradeName ?? null,
                'dealerCode' => $this->customer->dealerCode ?? null,
                'contactPerson' => $this->customer->contactPerson ?? null,
                'phone' => $this->customer->phone ?? null,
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
            'incomeHead' => [
                'id' => $this->incomeHead->id ?? null,
                'name' => $this->incomeHead->name ?? null,
            ],
            'bank' => [
                'id' => $this->bank->id ?? null,
                'bankName' => $this->bank->bankName ?? null,
                'accountNo' => $this->bank->accountNo ?? null,
                'shortName' => $this->bank->shortName ?? null,
            ],
            'voucher_number'  => $this->voucher_number,
            'income_date'     => $this->income_date,
            'income_amount'   => $this->income_amount,
            'payment_method'  => $this->payment_method,
            'note'            => $this->note,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'          => $this->status,
            'created_at'      => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}