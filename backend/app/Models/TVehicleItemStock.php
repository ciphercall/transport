<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class TVehicleItemStock extends Model
{
    protected $table = 'vehicle_item_stocks';

    protected $fillable = [
        'company_id',
        'vehicle_id',
        'category_id',
        'sub_category_id',
        'child_category_id',
        'product_id',
        'usage_type',
        'qty',
        'unitCost',
        'batchNo',
        'status',
    ];

    protected $casts = [
        'qty' => 'decimal:2',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class, 'company_id');
    }

    public function vehicle()
    {
        return $this->belongsTo(TVehicle::class, 'vehicle_id', 'id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function subCategory()
    {
        return $this->belongsTo(SubCategory::class, 'sub_category_id');
    }

    public function childCategory()
    {
        return $this->belongsTo(ChildCategory::class, 'child_category_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    // --- Scopes ---
    public function scopeActive(Builder $q): Builder
    {
        return $q->where('status', 'active');
    }
}