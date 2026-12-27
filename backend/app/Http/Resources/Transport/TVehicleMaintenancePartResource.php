<?php

namespace App\Http\Resources\Transport;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\InventorySerial;

class TVehicleMaintenancePartResource extends JsonResource
{
    public function toArray($request)
    {
        // $serials = InventorySerial::where('issued_vehicle_id', $this->job->vehicle_id)
        // ->where('product_id', $this->part_id)
        // ->where('status', 'issued')
        // ->orderBy('serial_no')
        // ->pluck('serial_no');

        $batchNos = $this->batch_no ?? [];

        if (!is_array($batchNos)) {
            $decoded = json_decode($batchNos, true);
            $batchNos = is_array($decoded) ? $decoded : [$batchNos];
        }

        $batchNos = array_values(array_filter($batchNos));

        $serials = collect();

        if (!empty($batchNos) && $this->job) {
            $serials = InventorySerial::where('product_id', $this->part_id)
                ->where('sector_id', $this->job->sector_id)
                ->where('issued_vehicle_id', $this->job->vehicle_id)
                ->whereIn('batch_id', $batchNos)
                ->whereIn('status', ['reserved', 'issued'])
                ->orderBy('serial_no')
                ->pluck('serial_no')
                ->values();
        }

        return [
            'id'  => $this->id,
            'job' => [
                'id' => $this->job->id ?? null,
                'job_no' => $this->job->job_no ?? null,
                'job_title' => $this->job->job_title ?? null,
            ],
            'subCategory' => [
                'id' => $this->subCategory->id ?? null,
                'subCategoryName' => $this->subCategory->subCategoryName ?? null,
            ],
            'childCategory' => [
                'id' => $this->childCategory->id ?? null,
                'childCategoryName' => $this->childCategory->childCategoryName ?? null,
            ],
            'part_id'        => $this->part_id,
            'part_name'      => $this->part_name,
            'part_type'      => $this->part_type,
            'unit'           => $this->unit,
            'quantity'       => $this->quantity,
            // 'batch_no'       => $this->batch_no,
            'batch_no' => $this->batch_no ?? [],
            'unit_price'     => $this->unit_price,
            'total_price'    => $this->total_price,
            'source'         => $this->source,
            'is_warranty'    => $this->is_warranty,
            'isAuthorBy'    => $this->isAuthorBy,
            'remarks'        => $this->remarks,
            'created_at'     => $this->created_at?->format('Y-m-d H:i'),
            // 'serial_no' => $serials,
            'serial_no' => $serials->values()->all(),
        ];
    }
}