<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class TVehicleItemMovement extends Model
{
    use SoftDeletes;

    protected $table = 't_vehicle_item_movements';

    protected $fillable = [
        'company_id',
        'module',
        'trx_code',
        'trx_type',
        'trx_date',
        'sector_id',
        'from_vehicle_id',
        'to_vehicle_id',
        'maintenance_job_id',
        'productType',
        'mechanic_id',
        'issue_type',
        'return_type',
        'note',
        'app_by',
        'status',
    ];

    protected $casts = [
        'trx_date' => 'date',
        'productType' => 'array',
        'issue_type'      => 'array',
    ];

    public function company()
    {
        return $this->hasOne(Company::class, 'id','company_id');
    }

    public function sector()
    {
        return $this->hasOne(Sector::class, 'id','sector_id');
    }

    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','mechanic_id');
    }

    // public function issueType(){
    //     return $this->hasOne(IssueType::class,'id','issue_type');
    // }

    public function fromVehicle()
    {
        return $this->hasOne(TVehicle::class, 'id','from_vehicle_id');
    }

    public function toVehicle()
    {
        return $this->hasOne(TVehicle::class, 'id','to_vehicle_id');
    }

    public function maintenanceJob()
    {
        return $this->hasOne(TVehicleMaintenanceJob::class,'id', 'maintenance_job_id');
    }

    public function approvedBy()
    {
        return $this->hasOne(User::class, 'id','app_by');
    }

    public function details()
    {
        return $this->hasMany(TVehicleItemMovementDetail::class, 'movement_id');
    }


    // -------- Scopes --------
    // public function scopeApproved(Builder $q): Builder
    // {
    //     return $q->where('status', 'approved');
    // }
}