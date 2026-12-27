<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
class Fuel extends Model
{
    use HasFactory, SoftDeletes;
    protected $table = 't_fuels';
    protected $fillable = [
        'fuel_name', 'farm_price','outside_farm_price', 'head_office_price', 'outside_head_office_price','others','unitId','product_id','crBy', 'appBy'
    ];
    public function unit(){
        return $this->hasOne(Unit::class,'id','unitId');
    }

    public function product(){
        return $this->hasOne(Product::class,'id','product_id');
    }
    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'crBy');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'appBy');
      }


}
