<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TWorkshop extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'workshop_name', 'workshop_type', 'company_id', 'sector_id', 'partner_id',
        'address', 'division_name', 'district_name', 'thana_name',
        'latitude', 'longitude', 'contact_person', 'contact_phone',
        'contact_email', 'cr_by', 'app_by', 'status', 'note'
    ];

    // --- Relations ---
    public function company(){
        return $this->hasOne(Company::class,'id','company_id');
    }


    public function sector(){
        return $this->hasOne(Sector::class,'id','sector_id');
    }

    public function partner(){
        return $this->hasOne(Dealer::class,'id','partner_id');
    }

    // public function division(){
    //     return $this->hasOne(Division::class,'id','division_id');
    // }
    // public function district(){
    //     return $this->hasOne(District::class,'id','district_id');
    // }
    // public function upazila(){
    //     return $this->hasOne(Upazila::class,'id','thana_id');
    // }

    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }
}