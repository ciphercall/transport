<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TStoreRequestProductHistoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'detailId' => $this->id,

            'storeRequest' => [
                'id' => $this->storeRequest->id ?? null,
                'reqNo' => $this->storeRequest->req_no ?? null,
                'requestDate' => optional($this->storeRequest->request_date)->format('Y-m-d'),
                'neededByDate' => optional($this->storeRequest->needed_by_date)->format('Y-m-d'),
                'requestType' => $this->storeRequest->request_type ?? null,
                'destinationType' => $this->storeRequest->destination_type ?? null,
                'priority' => $this->storeRequest->priority ?? null,
                'purpose' => $this->storeRequest->purpose ?? null,
                'remarks' => $this->storeRequest->remarks ?? null,
                'status' => $this->storeRequest->status ?? null,
            ],

            'company' => [
                'id' => $this->storeRequest->company->id ?? null,
                'nameEn' => $this->storeRequest->company->nameEn ?? null,
            ],

            'sector' => [
                'id' => $this->storeRequest->sector->id ?? null,
                'name' => $this->storeRequest->sector->name ?? null,
            ],

            'department' => [
                'id' => $this->storeRequest->department->id ?? null,
                'name' => $this->storeRequest->department->name ?? null,
            ],

            'headerVehicle' => [
                'id' => $this->storeRequest->vehicle->id ?? null,
                'tVehicleNo' => $this->storeRequest->vehicle->tVehicleNo ?? null,
            ],

            'headerMaintenanceJob' => [
                'id' => $this->storeRequest->maintenanceJob->id ?? null,
                'job_no' => $this->storeRequest->maintenanceJob->job_no ?? null,
                'job_title' => $this->storeRequest->maintenanceJob->job_title ?? null,
            ],

            'product' => [
                'id' => $this->product->id ?? null,
                'productName' => $this->product->productName ?? null,
                'shortName' => $this->product->shortName ?? null,
                'sizeOrWeight' => $this->product->sizeOrWeight ?? null,
            ],

            'unit' => [
                'id' => $this->unit->id ?? null,
                'name' => $this->unit->name ?? null,
            ],

            'detailVehicle' => [
                'id' => $this->vehicle->id ?? null,
                'tVehicleNo' => $this->vehicle->tVehicleNo ?? null,
            ],

            'detailMaintenanceJob' => [
                'id' => $this->maintenanceJob->id ?? null,
                'job_no' => $this->maintenanceJob->job_no ?? null,
                'job_title' => $this->maintenanceJob->job_title ?? null,
            ],

            'requestForType' => $this->request_for_type,
            'requestedQty' => (float) $this->requested_qty,
            'approvedQty' => (float) $this->approved_qty,
            'issuedQty' => (float) $this->issued_qty,
            'receivedQty' => (float) $this->received_qty,
            'pendingQty' => (float) $this->pending_qty,
            'reservedQty' => (float) $this->reserved_qty,
            'stockOnHandAtRequest' => (float) $this->stock_on_hand_at_request,
            'estimatedUnitCost' => (float) $this->estimated_unit_cost,
            'isSerialRequired' => (bool) $this->is_serial_required,
            'isBatchRequired' => (bool) $this->is_batch_required,
            'reasonNote' => $this->reason_note,
            'technicalNote' => $this->technical_note,
            'detailStatus' => $this->status,

            'createdAt' => optional($this->created_at)->toDateTimeString(),
            'updatedAt' => optional($this->updated_at)->toDateTimeString(),
        ];
    }
}
