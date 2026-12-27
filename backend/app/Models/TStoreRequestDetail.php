<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TStoreRequestDetail extends Model
{
    use SoftDeletes;

    protected $table = 't_store_request_details';

    protected $fillable = [
        'store_request_id',
        'product_id',
        'unit_id',
        'request_for_type',
        'vehicle_id',
        'maintenance_job_id',
        'requested_qty',
        'approved_qty',
        'issued_qty',
        'received_qty',
        'pending_qty',
        'reserved_qty',
        'stock_on_hand_at_request',
        'estimated_unit_cost',
        'is_serial_required',
        'is_batch_required',
        'reason_note',
        'technical_note',
        'status',
    ];

    protected $casts = [
        'requested_qty' => 'decimal:2',
        'approved_qty' => 'decimal:2',
        'issued_qty' => 'decimal:2',
        'received_qty' => 'decimal:2',
        'pending_qty' => 'decimal:2',
        'reserved_qty' => 'decimal:2',
        'stock_on_hand_at_request' => 'decimal:2',
        'estimated_unit_cost' => 'decimal:2',
        'is_serial_required' => 'boolean',
        'is_batch_required' => 'boolean',
    ];



   // 🔗 Relations
   public function storeRequest()
   {
       return $this->belongsTo(TStoreRequest::class, 'store_request_id');
   }

   public function product(){
    return $this->hasOne(Product::class,'id','product_id');
}

    public function unit(){
        return $this->hasOne(Unit::class,'id','unit_id');
    }

    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function maintenanceJob(){
        return $this->hasOne(TVehicleMaintenanceJob::class,'id','maintenance_job_id');
    }


}
