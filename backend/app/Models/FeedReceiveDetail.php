<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeedReceiveDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'receiveId', 'productId', 'trQty', 'rQty','unitCost','oldProductId','deviationQty','batchNo','note','unitId','sn','categoryId','subCategoryId','childCategoryId',
    ];

    public function product(){
        return $this->hasOne(Product::class,'id','productId');
    }

    public function unit(){
        return $this->hasOne(Unit::class,'id','unitId');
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


    public function receive()
    {
        return $this->belongsTo(FeedReceive::class, 'receiveId');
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
}