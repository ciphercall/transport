<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SettingArea extends Model
{
    use HasFactory;

    protected $table = 'setting_areas';

    protected $fillable = [
        'area_name_en',
        'area_name_bn',
        'type',
        'division_id',
        'district_id',
        'thana_id',
        'union_id',
        'latitude',
        'longitude',
        'address',
        'company_id',
        'sector_id',
        'cr_by',
        'app_by',
        'status',
    ];

    public function company(){
        return $this->hasOne(Company::class,'id','company_id');
    }
    public function sector(){
        return $this->hasOne(Sector::class,'id','sector_id');
    }
    public function division(){
        return $this->hasOne(Division::class,'id','division_id');
    }
    public function district(){
        return $this->hasOne(District::class,'id','district_id');
    }
    public function upazila(){
        return $this->hasOne(Upazila::class,'id','thana_id');
    }

    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }

}
