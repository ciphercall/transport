<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\IssueType;

class TVehicleMaintenanceJobResource extends JsonResource
{
    public function toArray($request)
    {
        $issueTypeIds = collect($this->issue_type ?? [])
            ->map(fn ($id) => (int) $id)
            ->filter()
            ->values()
            ->all();

        $issueTypes = IssueType::whereIn('id', $issueTypeIds)
            ->get(['id', 'code', 'name']);

        return [
            'id'             => $this->id,
            'job_no'         => $this->job_no,
            'job_title'      => $this->job_title,
            'job_date'       => $this->job_date?->format('Y-m-d'),
            'job_description'=> $this->job_description,
            'vehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],
            'mRequest' => [
                'id' => $this->mRequest->id ?? null,
                'tVehicleNo' => $this->mRequest->vehicle->tVehicleNo ?? null,
                'issue_type' => $this->mRequest->issue_type ?? null,

            ],
            'workshop' => [
                'id' => $this->workshop->id ?? null,
                'workshop_name' => $this->workshop->workshop_name ?? null,
            ],

            // edit ids
            'issue_type' => $issueTypeIds,

            //index
            'issueType' => $issueTypes,
            // 'issueType' => [
            //     'id' => $this->issueType->id ?? null,
            //     'code' => $this->issueType->code ?? null,
            //     'name' => $this->issueType->name ?? null,
            // ],

            // 'performed_by'   => $this->performed_by,
            // 'mechanic_id'    => $this->mechanic_id,
            'vendor' => [
                'id' => $this->vendor->id ?? null,
                'tradeName' => $this->vendor->tradeName ?? null,
                'dealerCode' => $this->vendor->dealerCode ?? null,
                'contactPerson' => $this->vendor->contactPerson ?? null,
                'phone' => $this->vendor->phone ?? null,
                'zoneName' => $this->vendor->zone->zoneName ?? null,
            ],
            'employee' => [
                'id' => optional($this->employee)->id,
                'employeeId' => optional($this->employee)->employeeId,
                'employeeName' => optional($this->employee)->employeeName,
            ],
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
            ],
            'driver' => [
                'id' => optional($this->driver)->id,
                'employeeId' => optional($this->driver)->employeeId,
                'employeeName' => optional($this->driver)->employeeName,
            ],
            'job_type'       => $this->job_type,
            'productType' => $this->productType ?? [],
            'labor_cost'     => $this->labor_cost,
            'parts_cost'     => $this->parts_cost,
            'other_cost'     => $this->other_cost,
            'discount'       => $this->discount,
            'tax'            => $this->tax,
            'grand_total'    => $this->grand_total,
            'status'         => $this->status,
            'maintenanceOdometer' => $this->maintenanceOdometer,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'auth_by'        => $this->auth_by,
            'created_at'     => $this->created_at?->format('Y-m-d H:i'),
            'details' => TVehicleMaintenancePartResource::collection($this->details),
        ];
    }
}
