<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\IssueType;

class TVehicleItemMovementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $issueTypeIds = collect($this->issue_type ?? [])
            ->map(fn ($id) => (int) $id)
            ->filter()
            ->values()
            ->all();

        $issueTypes = IssueType::whereIn('id', $issueTypeIds)
            ->get(['id', 'code', 'name']);

        return [
            'id' => $this->id,
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'module' => $this->module,
            'trxCode' => $this->trx_code,
            'trxType' => $this->trx_type,
            'trxDate'   => $this->trx_date?->format('Y-m-d'),
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
            ],
            'fromVehicle' => [
                'id' => $this->fromVehicle->id ?? null,
                'tVehicleNo' => $this->fromVehicle->tVehicleNo ?? null,
            ],
            'toVehicle' => [
                'id' => $this->toVehicle->id ?? null,
                'tVehicleNo' => $this->toVehicle->tVehicleNo ?? null,
            ],
            'maintenanceJob' => [
                'id' => $this->maintenanceJob->id ?? null,
                'job_no' => $this->maintenanceJob->job_no ?? null,
                'job_title' => $this->maintenanceJob->job_title ?? null,
                'job_date' => $this->maintenanceJob->job_date ?? null,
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
            'employee' => [
                'id' => optional($this->employee)->id,
                'employeeId' => optional($this->employee)->employeeId,
                'employeeName' => optional($this->employee)->employeeName,
            ],
            'productType' => $this->productType ?? [],
            'return_type' => $this->return_type,
            'note' => $this->note,
            'app_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'status' => $this->status,
            'createdAt'     => $this->created_at?->format('Y-m-d H:i'),
            'details' => TVehicleItemMovementDetailResource::collection($this->details),

        ];
    }
}
