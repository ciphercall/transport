<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TVehicleMaintenanceRequest extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'vehicle_id', 'driver_id', 'workshop_id', 'request_date',
        'issue_type', 'description', 'priority', 'status',
        'requested_parts', 'estimated_cost', 'approval_note',
        'cr_by', 'app_by','maintenanceOdometer',
    ];

    protected $casts = [
        'issue_type'      => 'array',
        'requested_parts' => 'array',
        'request_date' => 'date',
        'maintenanceOdometer'  => 'decimal:3',
    ];

    // --- Relations ---

    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','driver_id');
    }

    public function workshop(){
        return $this->hasOne(TWorkshop::class,'id','workshop_id');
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

}