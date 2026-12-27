<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class TVehicleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->route('t_vehicle') ?? 0;
        return [
            'tVehicleNo'       => 'required|string|max:20|unique:t_vehicles,tVehicleNo,' . $id,
            'regNo'            => 'required|string|max:64|unique:t_vehicles,regNo,' . $id,
            'numberPlate'      => 'required|string|max:64|unique:t_vehicles,numberPlate,' . $id,
            'chassisNumber'    => 'required|string|max:64|unique:t_vehicles,chassisNumber,' . $id,
            'engineNo'         => 'required|string|max:64|unique:t_vehicles,engineNo,' . $id,
            'companyId'        => 'nullable|integer',
            'vehicleTypeId'    => 'nullable|integer',
            'gpsDeviceId'      => 'nullable|integer',
            'vehicleModelId'   => 'nullable|integer',
            'vehicleSize'      => 'nullable|string|max:64',
            'vehicleCc'        => 'nullable|string|max:64',
            'purchaseDate'     => 'nullable|date',
            'color'            => 'nullable|string|max:32',
            'tyreSize'         => 'nullable|string|max:52',
            'ownership'        => 'in:owned,leased,rented,contract',
            'capacity'         => 'nullable|numeric|min:0',
            'capacityUnit'     => 'in:kg,ton,litre,bag',
            'fuelType' => 'nullable|array',
            'fuelTankCapacity' => 'nullable|numeric|min:0',
            'odometerUnit'     => 'in:km,mile',
            'currentOdometer'  => 'nullable|integer|min:0',
            'fuelTypeDetails' => 'nullable|array',
            'notes'            => 'nullable|string',
            'status'           => 'in:active,maintenance,inactive,retired',
        ];
    }
}
