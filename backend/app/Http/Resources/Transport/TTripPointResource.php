<?php

namespace App\Http\Resources\Transport;
use Illuminate\Http\Resources\Json\JsonResource;

class TTripPointResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'                => $this->id,
            // 'trip_id'           => $this->trip_id,
            // 'area_id'           => $this->area_id,
            // 'area_name'         => $this->area?->area_name_en,
            'trip' => [
                'id' => $this->trip->id ?? null,
                'tripTitle' => $this->trip->tripTitle ?? null,
                'trip_code' => $this->trip->trip_code ?? null,
            ],
            'area' => [
                'id' => $this->area->id ?? null,
                'area_name_en' => $this->area->area_name_en ?? null,

            ],
            'point_type'        => $this->point_type,
            'loadUnloadSequence'=> $this->loadUnloadSequence,
            'reach_time'        => $this->reach_time,
            'leave_time'        => $this->leave_time,
            'note'              => $this->note,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status'            => $this->status,
            'created_at'        => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}