<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripExpenseResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'              => $this->id,
            'trip' => [
                'id' => $this->trip->id ?? null,
                'tripTitle' => $this->trip->tripTitle ?? null,
                'trip_code' => $this->trip->trip_code ?? null,
            ],
            'employee' => [
                'id' => optional($this->employee)->id,
                'employeeId' => optional($this->employee)->employeeId,
                'employeeName' => optional($this->employee)->employeeName,
            ],
            'vehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],
            'accountLedgerName' => [
                'id' => $this->accountLedgerName->id ?? null,
                'name' => $this->accountLedgerName->name ?? null,
            ],

            'settlement' => [
                'id' => $this->settlement->id ?? null,
                'advance_amount' => $this->settlement->advance_amount ?? null,
            ],

            'bank' => [
                'id' => $this->bank->id ?? null,
                'bankName' => $this->bank->bankName ?? null,
                'accountNo' => $this->bank->accountNo ?? null,
                'shortName' => $this->bank->shortName ?? null,
            ],
            'payableAccountLedgerName' => [
                'id' => $this->payableAccountLedgerName->id ?? null,
                'name' => $this->payableAccountLedgerName->name ?? null,
            ],
            'date'            => $this->date,
            'amount'          => $this->amount,
            'payment_method'  => $this->payment_method,
            'voucher_number'  => $this->voucher_number,
            'note'            => $this->note,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'          => $this->status,
            // 'settled_at'      => $this->settled_at?->format('Y-m-d H:i'),
            // 'created_at'      => $this->created_at?->format('Y-m-d H:i'),

            'settled_at' => $this->settled_at ? date('Y-m-d H:i', strtotime($this->settled_at)) : null,

            'created_at' => $this->created_at ? date('Y-m-d H:i', strtotime($this->created_at)) : null,
        ];
    }
}