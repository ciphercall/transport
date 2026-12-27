<?php

namespace App\Http\Resources\Transport;

use App\Models\SettingArea;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TripCustomerBillResource extends JsonResource
{
    public function toArray($request)
    {
        $trip = $this->trip;

        // outside detect (vehicleArrangement == 'outside')
        $isOutside = $trip && strtolower((string) $trip->vehicleArrangement) === 'outside';

        $loadIds = is_array($this->loadPointIds)
            ? $this->loadPointIds
            : (json_decode($this->loadPointIds, true) ?? []);

        $unloadIds = is_array($this->unloadPointIds)
            ? $this->unloadPointIds
            : (json_decode($this->unloadPointIds, true) ?? []);

        return [
            'id' => $this->id,

            'trip' => $trip ? [
                'id'            => $trip->id,
                'tripTitle'     => $trip->tripTitle,
                'voucherNumber' => $trip->voucherNumber,
                'challanNumber' => $trip->challanNumber,
                'trip_code' => $trip->trip_code,

                'vehicleArrangement' => $trip->vehicleArrangement,

                // ✅ Own vehicle (t_vehicles)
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

            'customer' => [
                'id'            => $this->customer?->id,
                'tradeName'     => $this->customer?->tradeName,
                'dealerCode'    => $this->customer?->dealerCode,
                'contactPerson' => $this->customer?->contactPerson,
                'phone'         => $this->customer?->phone,
            ],

            'accountLedgerName' => [
                'id'   => $this->accountLedgerName?->id,
                'name' => $this->accountLedgerName?->name,
            ],

            'date'           => $this->date,
            'voucher_number' => $this->voucher_number,
            'amount'         => $this->amount,

            'tripType'        => $this->tripType,
            'phoneNumber'     => $this->phoneNumber,
             //  ids + name
             'loadPoints' => SettingArea::whereIn('id', $loadIds)->get(['id','area_name_en']),
             'unloadPoints' => SettingArea::whereIn('id', $unloadIds)->get(['id','area_name_en']),
            'referenceName'           => $this->referenceName,
            'note'           => $this->note,

            'cr_by' => $this->createdBy?->name,
            'app_by' => $this->approvedBy?->name,

            'status'     => $this->status,
            'created_at' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}