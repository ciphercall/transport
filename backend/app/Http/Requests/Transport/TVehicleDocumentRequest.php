<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class TVehicleDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('t_vehicle_document');

        return [
            'vehicleId'         => 'nullable|exists:t_vehicles,id',
            'type'              => 'nullable|in:registration,fitness,route_permit,tax_token,noc,import_documents,pollution,lease_agreement,other',
            'docNo'             => 'nullable|string|max:128',
            'issueDate'         => 'nullable|date',
            'expiryDate'        => 'nullable|date|after_or_equal:issueDate',
            'reminderDaysBefore'=> 'nullable|integer|min:1|max:365',
            'reference'         => 'nullable|string|max:190',
            'filePath'          => 'nullable|string|max:1024',
            'notes'             => 'nullable|string',
            'status'            => 'nullable|in:valid,expired,pending,unknown',
        ];
    }
}