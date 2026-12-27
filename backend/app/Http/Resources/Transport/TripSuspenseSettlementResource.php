<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripSuspenseSettlementResource extends JsonResource
{
    public function toArray($request)
    {
        $details = collect($this->details ?? []);

        return [
            'id' => $this->id,

            'trip' => [
                'id' => optional($this->trip)->id,
                'tripTitle' => optional($this->trip)->tripTitle,
                'trip_code' => optional($this->trip)->trip_code,
                'startDateTime' => optional($this->trip)->startDateTime,
                'unloadDateTime' => optional($this->trip)->unloadDateTime,
            ],

            'employee' => [
                'id' => optional($this->employee)->id,
                'employeeId' => optional($this->employee)->employeeId,
                'employeeName' => optional($this->employee)->employeeName,
            ],

            'vehicle' => [
                'id' => optional($this->vehicle)->id,
                'tVehicleNo' => optional($this->vehicle)->tVehicleNo,
            ],

            'suspense' => [
                'id' => optional($this->suspense)->id,
                'voucher_number' => optional($this->suspense)->voucher_number,
            ],
            'payment_method' => $this->payment_method,
            'settlement_date' => $this->settlement_date,
            'advance_amount' => $this->advance_amount,
            'expense_total' => $this->expense_total,
            'fuel_total' => $this->fuel_total,
            'used_total' => $this->used_total,
            'return_amount' => $this->return_amount,
            'payable_amount' => $this->payable_amount,
            'cash_return_received' => $this->cash_return_received,
            'cash_paid_to_driver' => $this->cash_paid_to_driver,
            'driver_due_carried' => $this->driver_due_carried,
            'driver_payable_carried' => $this->driver_payable_carried,

            'payableLedger' => [
                'id' => optional($this->payableLedger)->id,
                'name' => optional($this->payableLedger)->name,
            ],

            'receivableLedger' => [
                'id' => optional($this->receivableLedger)->id,
                'name' => optional($this->receivableLedger)->name,
            ],

            // 'approved_at' => $this->approved_at?->format('Y-m-d H:i'),
            'note' => $this->note,
            'cr_by' => optional($this->createdBy)->name,
            'app_by' => optional($this->approvedBy)->name,
            'status' => $this->status,

            'details' => TripSuspenseSettlementDetailResource::collection($this->whenLoaded('details')),
            // 'trip_expenses' => TripExpenseResource::collection($this->whenLoaded('trip_expenses')),

            // 'created_at' => $this->created_at?->format('Y-m-d H:i'),


             // new grouped data
             'suspense' => $details
             ->where('source_type', 'suspense_issue')
             ->pluck('suspenseIssue')
             ->filter()
             ->map(function ($item) {
                $item->tripTitle = optional($item->trip)->tripTitle;
                $item->employeeName = optional($item->employee)->employeeName;
                $item->tVehicleNo = optional($item->vehicle)->tVehicleNo;
                return $item;
            })
             ->values(),

            // 'expense' => $details
            //     ->where('source_type', 'trip_expense')
            //     ->pluck('tripExpense')
            //     ->filter()
            //     ->values(),

            'expense' => $details
                ->where('source_type', 'trip_expense')
                ->pluck('tripExpense')
                ->filter()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'trip_id' => $item->trip_id,
                        'expense_head_id' => $item->expense_head_id,
                        'expense_head_name' => optional($item->accountLedgerName)->name,
                        'driver_id' => $item->driver_id,
                        'vehicle_id' => $item->vehicle_id,
                        'date' => $item->date,
                        'amount' => $item->amount,
                        'payment_method' => $item->payment_method,
                        'paymentHead_id' => $item->paymentHead_id,
                        'voucher_number' => $item->voucher_number,
                        'note' => $item->note,
                        'settlement_id' => $item->settlement_id,
                        'status' => $item->status,
                    ];
                })
                ->values(),

            'fuel_details' => $details
                ->where('source_type', 'trip_fuel')
                ->pluck('tripFuelDetail')
                ->filter()
                ->values(),

            'approved_at' => $this->approved_at
            ? date('Y-m-d H:i', strtotime($this->approved_at))
            : null,

            'created_at' => $this->created_at
            ? date('Y-m-d H:i', strtotime($this->created_at))
            : null,

        ];
    }
}
