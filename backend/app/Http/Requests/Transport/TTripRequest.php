<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class TTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('t_trip');

        return [
            'companyId'          => 'nullable|integer',
            'tripType'           => 'nullable|string|max:64',
            'voucherNumber'      => 'nullable|string|max:64',
            'challanNumber'      => 'nullable|string|max:64',
            'tripTitle'          => 'nullable|string|max:255',
            'orderNo'            => 'nullable|string|max:64',
            'gatePassNo'         => 'nullable|string|max:64',
            'startDateTime'      => 'nullable|date',
            'unloadDateTime'     => 'nullable|date|after_or_equal:startDateTime',
            'loadPointIds'       => 'nullable|array',
            'unloadPointIds'     => 'nullable|array',
            'vehicleArrangement' => 'in:ownVehicle,outsideVehicle',
            'vehicleId'          => 'nullable|integer',
            'outsideVendorId'    => 'nullable|integer',
            'vehicleNumber'      => 'nullable|string|max:64',
            'outsideDriverInfo'  => 'nullable|string|max:255',
            'outsideHelperInfo'  => 'nullable|string|max:255',
            // 'driverId'           => 'nullable|integer',
            // 'helperId'           => 'nullable|integer',
            'driver_id'       => 'nullable|exists:sales_employees_flat,employeeId',
            'helperId'       => 'nullable|exists:sales_employees_flat,employeeId',
            'goods'              => 'nullable|string',
            'qty'                => 'nullable|numeric|min:0',
            'unitId'             => 'nullable|integer',
            'box'                => 'nullable|string|max:64',
            'productIds'         => 'nullable|array',
            'customerId'         => 'nullable|string|max:128',
            'customerName'       => 'nullable|string|max:128',
            'referencePhone'     => 'nullable|string|max:32',
            'supplierId'         => 'nullable|string|max:128',
            'note'               => 'nullable|string',
            'totalSupplierBill'  => 'nullable|numeric|min:0',
            'totalCustomerBill'  => 'nullable|numeric|min:0',
            'odometerStart'  => 'nullable',
            'odometerEnd'  => 'nullable',
            'status'             => 'in:draft,booked,inTransit,delivered,cancelled,archived',
        ];
    }
}