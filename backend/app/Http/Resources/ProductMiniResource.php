<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductMiniResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            // 'productId' => $this->productId,
            'productName' => $this->productName,
            'brand' => [
                'id' => $this->brand->id ?? null,
                'name' => $this->brand->name ?? null,
            ],
            'image' =>$this->image ? config('app.url') . "/" . config('imagepath.product') . $this->image : asset('images/blank-image.png'),

        ];
    }
}