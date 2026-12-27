<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class SettingAreaResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'           => $this->id,
            'area_name_en' => $this->area_name_en,
            'area_name_bn' => $this->area_name_bn,
            'type'         => $this->type,
            // 'division_id'  => $this->division_id,
            // 'district_id'  => $this->district_id,
            // 'thana_id'     => $this->thana_id,
            'division' => $this->whenLoaded('division') ? [
                'id' => $this?->division?->id,
                'name' => $this?->division?->name,
                ] : null,

              'district' => $this->whenLoaded('district') ? [
                'id' => $this?->district?->id,
                'name' => $this?->district?->name,
                ] : null,

             'upazila' => $this->whenLoaded('upazila') ? [
                'id' => $this?->upazila?->id,
                'name' => $this?->upazila?->name,
                ] : null,
            'union_id'     => $this->union_id,
            'latitude'     => $this->latitude,
            'longitude'    => $this->longitude,
            'address'      => $this->address,
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
                'description' => $this->sector->description ?? null,

            ],
            // 'company_id'   => $this->company_id,
            // 'sector_id'    => $this->sector_id,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'       => $this->status,
            'created_at'   => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}