<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TVehicleItemMovementDetail extends Model
{
    protected $table = 't_vehicle_item_movement_details';

    protected $fillable = [
        'movement_id',
        'product_id',
        'part_type',
        'qty',
        'rQty',
        'unit_cost',
        'total_cost',
        'batch_no',
        // 'serial_id',
        'maintenance_part_id',
        'remarks',
        'subCategoryId',
        'childCategoryId',

    ];

    protected $casts = [
        'qty' => 'decimal:2',
        'unit_cost' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'batch_no' => 'array',
    ];

    public function movement()
    {
        return $this->belongsTo(TVehicleItemMovement::class, 'movement_id', 'id');
    }

    public function product()
    {
        return $this->hasOne(Product::class, 'id','product_id');
    }

    public function maintenancePart()
    {
        return $this->hasOne(TVehicleMaintenancePart::class, 'id','maintenance_part_id');
    }

    //
    //     public function serial()
    // {
    //     return $this->belongsTo(InventorySerial::class, 'serial_id', 'id');
    // }

    public function subCategory(){
        return $this->hasOne(SubCategory::class,'id','subCategoryId');
    }
    public function childCategory(){
        return $this->hasOne(ChildCategory::class,'id','childCategoryId');
    }
}