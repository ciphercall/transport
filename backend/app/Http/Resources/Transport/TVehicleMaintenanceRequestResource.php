<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\IssueType;

class TVehicleMaintenanceRequestResource extends JsonResource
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
            'vehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],
            'employee' => [
                'id' => optional($this->employee)->id,
                'employeeId' => optional($this->employee)->employeeId,
                'employeeName' => optional($this->employee)->employeeName,
            ],
            'workshop' => [
                'id' => $this->workshop->id ?? null,
                'workshop_name' => $this->workshop->workshop_name ?? null,
            ],
            'request_date'   => $this->request_date?->format('Y-m-d'),

             // edit ids
            'issue_type' => $issueTypeIds,

            //index
            'issueType' => $issueTypes,

            // show
            // 'issueTypeName' => $issueTypes->pluck('name')->implode(', '),

            // 'issueType' => [
            //     'id' => $this->issueType->id ?? null,
            //     'code' => $this->issueType->code ?? null,
            //     'name' => $this->issueType->name ?? null,
            // ],
            'description'    => $this->description,
            'priority'       => $this->priority,
            'status'         => $this->status,
            'maintenanceOdometer' => $this->maintenanceOdometer,
            'requested_parts'=> $this->requested_parts,
            'estimated_cost' => $this->estimated_cost,
            'approval_note'  => $this->approval_note,
            'cr_by' => $this->createdBy ? $this->createdBy->name : null,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'created_at'     => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}