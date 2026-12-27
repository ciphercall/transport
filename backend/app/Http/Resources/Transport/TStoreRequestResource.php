<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TStoreRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reqNo' => $this->req_no,
            'company' => [
                'id' => $this->company->id ?? null,
                'nameEn' => $this->company->nameEn ?? null,
            ],
            'sector' => [
                'id' => $this->sector->id ?? null,
                'name' => $this->sector->name ?? null,
            ],
            'department' => [
                'id' => $this->department->id ?? null,
                'name' => $this->department->name ?? null,
            ],
            'vehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],
            'maintenanceJob' => [
                'id' => $this->maintenanceJob->id ?? null,
                'job_no' => $this->maintenanceJob->job_no ?? null,
                'job_title' => $this->maintenanceJob->job_title ?? null,
            ],
            'srcWarehouse' => [
                'id' => $this->srcWarehouse->id ?? null,
                'name' => $this->srcWarehouse->name ?? null,
            ],
            'desWarehouse' => [
                'id' => $this->desWarehouse->id ?? null,
                'name' => $this->desWarehouse->name ?? null,
            ],
            'requestDate'       => $this->request_date?->format('Y-m-d'),
            'neededByDate'       => $this->needed_by_date?->format('Y-m-d'),
            // 'requestDate' => optional($this->request_date)->format('Y-m-d'),
            // 'neededByDate' => optional($this->needed_by_date)->format('Y-m-d'),
            'destinationType' => $this->destination_type,
            'requestType' => $this->request_type,
            'priority' => $this->priority,
            'purpose' => $this->purpose,
            'remarks' => $this->remarks,
            'requested_by' => $this->requestedBy ? $this->requestedBy->name : null,
            'checked_by' => $this->checkedBy ? $this->checkedBy->name : null,
            'approved_by' => $this->approvedBy ? $this->approvedBy->name : null,
            'store_review_by' => $this->storeReviewBy ? $this->storeReviewBy->name : null,
            'final_approved_by' => $this->finalApprovedBy ? $this->finalApprovedBy->name : null,
            'totalItems' => (float) $this->total_items,
            'totalRequestedQty' => (float) $this->total_requested_qty,
            'estimatedValue' => (float) $this->estimated_value,
            'rejectionReason' => $this->rejection_reason,
            'status' => $this->status,
            'details' => TStoreRequestDetailResource::collection($this->details),
            'createdAt' => optional($this->created_at)->toDateTimeString(),
            'updatedAt' => optional($this->updated_at)->toDateTimeString(),
        ];
    }
}
