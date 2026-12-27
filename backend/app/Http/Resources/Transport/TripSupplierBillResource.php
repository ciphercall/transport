<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripSupplierBillResource extends JsonResource
{
    public function toArray($request)
    {
        $trip = $this->trip;

        // আপনার system এ outside চেনার rule: vehicleArrangement == 'outside' হলে ধরলাম
        $isOutside = $trip && strtolower((string) $trip->vehicleArrangement) === 'outside';

        return [
            'id' => $this->id,

            'trip' => $trip ? [
                'id'               => $trip->id,
                'tripTitle'        => $trip->tripTitle,
                'voucherNumber'    => $trip->voucherNumber,
                'challanNumber'    => $trip->challanNumber,
                'trip_code'        => $trip->trip_code,

                'vehicleArrangement' => $trip->vehicleArrangement,

                // ✅ Own vehicle join (t_vehicles)
                'vehicleId'   => $trip->vehicleId,
                'vehicleNo'   => $trip->vehicleInfo?->tVehicleNo ?? '',
                'numberPlate' => $trip->vehicleInfo?->numberPlate ?? '',

                // ✅ Driver/Helper (own হলে sales_employees_flat join)
                'driver' => $isOutside ? null : [
                    'employeeId'   => $trip->driverInfo?->employeeId,
                    'employeeName' => $trip->driverInfo?->employeeName,
                    'phone'        => $trip->driverInfo?->phone_number,
                ],

                'helper' => $isOutside ? null : [
                    'employeeId'   => $trip->helperInfo?->employeeId,
                    'employeeName' => $trip->helperInfo?->employeeName,
                    'phone'        => $trip->helperInfo?->phone_number,
                ],

                // ✅ Outside vehicle info (t_trips columns)
                'outside' => [
                    'outsideVehicleType' => $trip->outsideVehicleType,
                    'outsideVehicleSize' => $trip->outsideVehicleSize,
                    'outsideDriverInfo'  => $trip->outsideDriverInfo,
                    'outsideHelperInfo'  => $trip->outsideHelperInfo,
                ],
            ] : null,

            'supplier' => [
                'id'            => $this->supplier?->id,
                'tradeName'     => $this->supplier?->tradeName,
                'dealerCode'    => $this->supplier?->dealerCode,
                'contactPerson' => $this->supplier?->contactPerson,
                'phone'         => $this->supplier?->phone,
            ],

            // ✅ tradeName outside (top-level)
            'tradeName' => $this->supplier?->tradeName ?? null,

            'accountLedgerName' => [
                'id'   => $this->accountLedgerName?->id,
                'name' => $this->accountLedgerName?->name,
            ],

            'date'           => $this->date,
            'voucher_number' => $this->voucher_number,
            'amount'         => $this->amount,
            'note'           => $this->note,

            'cr_by' => $this->createdBy?->name,
            'app_by' => $this->approvedBy?->name,

            'status'     => $this->status,
            'created_at' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}