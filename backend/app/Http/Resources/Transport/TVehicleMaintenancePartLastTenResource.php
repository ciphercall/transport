<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleMaintenancePartLastTenResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            // 'id' => $this->id,
            'maintenance_part_row_id' => $this->id,
            'job' => [
                'id'        => $this->job->id ?? null,
                'job_no'    => $this->job->job_no ?? null,
                'job_title' => $this->job->job_title ?? null,
                'job_date'  => !empty($this->job?->job_date)
                    ? date('Y-m-d', strtotime($this->job->job_date))
                    : null,
                'status'    => $this->job->status ?? null,
            ],

            'vehicle' => [
                'id'         => $this->job->vehicle->id ?? null,
                'tVehicleNo' => $this->job->vehicle->tVehicleNo ?? null,
            ],

            'sector' => [
                'id'   => $this->job->sector->id ?? null,
                'name' => $this->job->sector->name ?? null,
            ],

            'part' => [
                'id'        => $this->part_id,
                'part_name' => $this->part_name,
                'part_type' => $this->part_type,
                'unit'      => $this->unit,
            ],

            'quantity'    => $this->quantity,
            'batch_no'    => $this->batch_no,
            'unit_price'  => $this->unit_price,
            'total_price' => $this->total_price,
            'source'      => $this->source,
            'remarks'     => $this->remarks,
            'created_at'  => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}