<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TStoreRequestDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'storeRequest' => [
                'id' => $this->storeRequest->id ?? null,
                'req_no' => $this->storeRequest->req_no ?? null,
            ],
            'product' => [
                'id' => $this->product->id ?? null,
                'productName' => $this->product->productName ?? null,
                'sizeOrWeight' => $this->product->sizeOrWeight ?? null,
                'shortName' => $this->product->shortName ?? null,
            ],
            'unit' => [
                'id' => $this->unit->id ?? null,
                'name' => $this->unit->name ?? null,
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
            'status' => $this->status,
            'createdAt' => optional($this->created_at)->toDateTimeString(),
            'updatedAt' => optional($this->updated_at)->toDateTimeString(),
        ];
    }
}
