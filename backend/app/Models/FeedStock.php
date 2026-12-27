<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FeedStock extends Model
{
    use HasFactory, SoftDeletes;
    protected $guarded = ['id'];

    public function sector()
    {
        return $this->hasOne(Sector::class, 'id', 'sectorId');
    }
    public function product()
    {
        return $this->hasOne(Product::class, 'id', 'productId');
    }

    public function category(){
        return $this->hasOne(Category::class,'id','categoryId');
    }

    public function subCategory(){
        return $this->hasOne(SubCategory::class,'id','subCategoryId');
    }
    public function childCategoryF(){
        return $this->hasOne(ChildCategory::class,'id','childCategoryId');
    }

    public function childCategory()
    {
        return $this->hasOneThrough(
            ChildCategory::class,
            Product::class,
            'id',
            'id',
            'productId',
            'childCategoryId'
        );
    }

    //
    public function inventorySerials()
    {
        return $this->hasMany(InventorySerial::class, 'product_id', 'productId')
            ->whereColumn('inventory_serials.sector_id', 'feed_stocks.sectorId')
            ->whereNull('inventory_serials.issued_vehicle_id'); // stock only
    }


}
