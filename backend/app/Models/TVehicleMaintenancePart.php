<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TVehicleMaintenancePart extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'maintenance_job_id', 'part_id', 'part_name', 'part_type',
        'unit', 'quantity', 'batch_no', 'unit_price', 'source',
        'is_warranty', 'remarks','subCategoryId','childCategoryId','isAuthorBy'
    ];

    protected $casts = [
        'is_warranty' => 'boolean',
        'isAuthorBy' => 'boolean',
        'quantity' => 'decimal:2',
        'unit_price' => 'decimal:2',
        'batch_no' => 'array',

    ];


    // 🔗 Relations
    // public function job(){
    //     return $this->hasOne(TVehicleMaintenanceJob::class,'id','maintenance_job_id');
    // }

    public function job()
    {
        return $this->belongsTo(TVehicleMaintenanceJob::class, 'maintenance_job_id');
    }

    public function product()
    {
        return $this->hasOne(Product::class, 'id', 'part_id');
    }

    public function subCategory(){
        return $this->hasOne(SubCategory::class,'id','subCategoryId');
    }
    public function childCategory(){
        return $this->hasOne(ChildCategory::class,'id','childCategoryId');
    }

}