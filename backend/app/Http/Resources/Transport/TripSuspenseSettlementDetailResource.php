<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;

class TripSuspenseSettlementDetailResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'settlement_id' => $this->settlement_id,
            'source_type' => $this->source_type,
            'source_id' => $this->source_id,
            'amount' => $this->amount,
            'note' => $this->note,
            // 'created_at' => $this->created_at?->format('Y-m-d H:i'),
            // 'updated_at' => $this->updated_at?->format('Y-m-d H:i'),

            'created_at' => $this->created_at
            ? date('Y-m-d H:i', strtotime($this->created_at))
            : null,

            'updated_at' => $this->updated_at
            ? date('Y-m-d H:i', strtotime($this->updated_at))
            : null,

        ];
    }
}
