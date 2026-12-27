<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TWorkshopResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'              => $this->id,
            'workshop_name'   => $this->workshop_name,
            'workshop_type'   => $this->workshop_type,
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
            ],
            'partner' => [
                'id' => $this->partner->id ?? null,
                'tradeName' => $this->partner->tradeName ?? null,
                'dealerCode' => $this->partner->dealerCode ?? null,
                'contactPerson' => $this->partner->contactPerson ?? null,
                'phone' => $this->partner->phone ?? null,
            ],
            'address'         => $this->address,
            'division_name'   => $this->division_name,
            'district_name'   => $this->district_name,
            'thana_name'      => $this->thana_name,
            'latitude'        => $this->latitude,
            'longitude'       => $this->longitude,
            'contact_person'  => $this->contact_person,
            'contact_phone'   => $this->contact_phone,
            'contact_email'   => $this->contact_email,
            'note'            => $this->note,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'          => $this->status,
            'created_at'      => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
