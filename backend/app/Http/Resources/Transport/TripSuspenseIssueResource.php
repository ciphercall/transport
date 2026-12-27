<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripSuspenseIssueResource extends JsonResource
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
            'bank' => [
                'id' => $this->bank->id ?? null,
                'name' => $this->bank->name ?? null,
            ],
            'voucher_number'  => $this->voucher_number,
            'issue_date'      => $this->issue_date,
            'advance_amount'  => $this->advance_amount,
            'payment_method'  => $this->payment_method,
            'account_head'    => $this->account_head,
            'purpose'         => $this->purpose,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'          => $this->status,
            'settled_amount'  => $this->settled_amount,
            'remaining_amount'=> $this->remaining_amount,
            'settled_at'=> $this->settled_at,
            'created_at'      => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
