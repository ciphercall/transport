<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TStoreRequest extends Model
{
    use SoftDeletes;

    protected $table = 't_store_requests';

    protected $fillable = [
        // 'req_no',
        'company_id',
        'sector_id',
        'department_id',
        'vehicle_id',
        'maintenance_job_id',
        'source_warehouse_id',
        'destination_warehouse_id',
        'request_date',
        'needed_by_date',
        'destination_type',
        'request_type',
        'priority',
        'purpose',
        'remarks',
        'requested_by',
        'checked_by',
        'approved_by',
        'store_review_by',
        'final_approved_by',
        'total_items',
        'total_requested_qty',
        'estimated_value',
        'rejection_reason',
        'status',
    ];

    protected $casts = [
        'request_date' => 'date:Y-m-d',
        'needed_by_date' => 'date:Y-m-d',
        'total_items' => 'decimal:2',
        'total_requested_qty' => 'decimal:2',
        'estimated_value' => 'decimal:2',
    ];

     // 🔗 Relations

     public function company(){
        return $this->hasOne(Company::class,'id','company_id');
    }
    public function sector(){
        return $this->hasOne(Sector::class,'id','sector_id');
    }

    public function department(){
        return $this->hasOne(Department::class,'id','department_id');
    }

     public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function maintenanceJob(){
        return $this->hasOne(TVehicleMaintenanceJob::class,'id','maintenance_job_id');
    }

    public function srcWarehouse(){
        return $this->hasOne(Sector::class,'id','source_warehouse_id');
    }
    public function desWarehouse(){
        return $this->hasOne(Sector::class,'id','destination_warehouse_id');
    }

    public function requestedBy()
    {
        return $this->hasOne(User::class, 'id', 'requested_by');
    }

    public function checkedBy()
    {
        return $this->hasOne(User::class, 'id', 'checked_by');
    }

    public function approvedBy()
    {
        return $this->hasOne(User::class, 'id', 'approved_by');
    }

    public function storeReviewBy()
    {
        return $this->hasOne(User::class, 'id', 'store_review_by');
    }

    public function finalApprovedBy()
    {
        return $this->hasOne(User::class, 'id', 'final_approved_by');
    }


    public function details()
    {
        return $this->hasMany(TStoreRequestDetail::class, 'store_request_id');
    }

     // req_no unique auto create
   public static function boot()
   {
       parent::boot();

       static::creating(function ($model) {

           $model->req_no = 'TSR' . date('y') . date('m') . str_pad(self::max('id') + 1, 4, '0', STR_PAD_LEFT);
       });
   }
}
