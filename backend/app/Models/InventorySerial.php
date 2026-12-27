<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InventorySerial extends Model
{
    protected $fillable = [
        'product_id', 'batch_id', 'sector_id', 'serial_no', 'barcode_no',
        'purchase_date', 'activation_date', 'expiry_date',
        'issued_vehicle_id', 'warranty_claim_id','status'
    ];

    // Relations

    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','issued_vehicle_id');
    }

    public function sector(){
        return $this->hasOne(Sector::class,'id','sector_id');
    }

    public function product()
    {
        return $this->hasOne(Product::class, 'id', 'product_id');
    }

    protected static function boot()
    {
        parent::boot();

        // 🔹 Auto barcode generate on create
        static::creating(function ($model) {

            $model->barcode_no = 'pending';
        });

        static::created(function ($model) {

            $id         = $model->id;
            $product_id = $model->product_id;
            $sector_id  = $model->sector_id;

            $date       = now()->format('ymd'); // yymmdd

            $barcode = "{$id}-{$product_id}-{$sector_id}-{$date}";


            $model->barcode_no = $barcode;
            $model->save();
        });
    }
}