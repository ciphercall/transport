<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TVehicleMaintenanceJob extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'maintenance_request_id', 'workshop_id', 'vehicle_id',
        'job_date', 'job_no', 'job_title', 'job_description',
        'labor_cost', 'parts_cost', 'other_cost', 'discount', 'tax',
        'issue_type', 'mechanic_id', 'performed_by', 'job_type', 'productType', 'status','sector_id','driver_id',
        'cr_by', 'auth_by', 'app_by','maintenanceOdometer',
    ];

    protected $casts = [
        'issue_type'      => 'array',
        'job_date' => 'date',
        'productType' => 'array',
        'maintenanceOdometer'  => 'decimal:3',
    ];

    // 🔗 Relations

    public function mRequest(){
        return $this->hasOne(TVehicleMaintenanceRequest::class,'id','maintenance_request_id');
    }

     public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','mechanic_id');
    }
    public function vendor(){
        return $this->hasOne(Dealer::class,'id','performed_by');
    }

    public function workshop(){
        return $this->hasOne(TWorkshop::class,'id','workshop_id');
    }

    public function sector(){
        return $this->hasOne(Sector::class,'id','sector_id');
    }

    public function driver(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','driver_id');
    }

    // public function issueType(){
    //     return $this->hasOne(IssueType::class,'id','issue_type');
    // }

    public function createdBy()
    {
        return $this->hasOne(User::class, 'id', 'cr_by');
    }



    public function approvedBy()
    {
        return $this->hasOne(User::class, 'id', 'app_by');
    }

     // Define relationship to TVehicleMaintenancePart
     public function details()
     {
         return $this->hasMany(TVehicleMaintenancePart::class, 'maintenance_job_id');
     }

      // job_no unique auto create
    public static function boot()
    {
        parent::boot();

        static::creating(function ($model) {

            $model->job_no = 'VMJ' . date('y') . date('m') . str_pad(self::max('id') + 1, 4, '0', STR_PAD_LEFT);
        });
    }
}
