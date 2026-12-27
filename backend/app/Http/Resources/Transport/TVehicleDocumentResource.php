<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleDocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                 => $this->id,
            'vehicleId'          => $this->vehicleId,
            'vehicleNo'    => optional($this->vehicleInfo)->tVehicleNo ?? '',
            'numberPlate'  => optional($this->vehicleInfo)->numberPlate ?? '',

            'type'               => $this->type,
            'docNo'              => $this->docNo,
            'issueDate'          => optional($this->issueDate)->format('Y-m-d'),
            'expiryDate'         => optional($this->expiryDate)->format('Y-m-d'),

            'reminderDaysBefore' => $this->reminderDaysBefore,
            'reference'          => $this->reference,

            // 🔥 Send both path & usable URL
            'filePath'           => $this->filePath,
            'file_url'           => $this->file_url, // <-- 🔥 MUST ADD THIS
            // True when the row has a path but the file is gone (missing
            // storage:link or deleted upload) so the UI can say so.
            'fileMissing'        => $this->file_missing,

            'notes'              => $this->notes,
            'crBy'               => $this->createdBy ? $this->createdBy->name : null,
            'appBy'              => $this->approvedBy ? $this->approvedBy->name : null,
            'status'             => $this->status,

            'created_at'         => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at'         => $this->updated_at?->format('Y-m-d H:i:s'),
        ];
    }
}
