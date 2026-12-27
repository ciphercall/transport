<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TVehicleKmplDetailResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'kmplSet' => [
                'id' => $this->kmplSet->id ?? null,
                'remarks' => $this->kmplSet->remarks ?? null,
            ],
            'fuel_type'        => $this->fuel_type,
            'standard_kmpl'      => $this->standard_kmpl,
            'is_active'    => $this->is_active,
            'created_at'     => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}