<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SectorWiseClosingStock extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected $casts = [
        'stockId' => 'integer',
        'productId' => 'integer',
        'categoryId' => 'integer',
        'subCategoryId' => 'integer',
        'childCategoryId' => 'integer',
        'sectorId' => 'integer',
        'batchCount' => 'integer',
        'totalBalanceQty' => 'decimal:2',
        'avgPrice' => 'decimal:4',
        'totalPrice' => 'decimal:2',
    ];

    public function stock()
    {
        return $this->belongsTo(FeedStock::class, 'stockId', 'id');
    }

    public function sector()
    {
        return $this->belongsTo(Sector::class, 'sectorId', 'id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'productId', 'id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'categoryId', 'id');
    }

    public function subCategory()
    {
        return $this->belongsTo(SubCategory::class, 'subCategoryId', 'id');
    }

    public function childCategory()
    {
        return $this->belongsTo(ChildCategory::class, 'childCategoryId', 'id');
    }
}