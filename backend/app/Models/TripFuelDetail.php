<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class TripFuelDetail extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'trip_fuel_details';

    protected $fillable = [
        'voucher_no',
        'trip_id',
        'vehicle_id',
        'driver_id',
        'head_id',
        'fuel_id',
        'fuel_date',
        'fuel_qty',
        'unit_price',
        'total_amount',
        'odometer',
        'source_type',
        'payment_source',
        'note',
        'settlement_id',
        'settled_at',
        'crBy',
        'appBy',
        'status',
    ];

    protected $casts = [
        'fuel_date'     => 'date:Y-m-d',
        'fuel_qty'      => 'decimal:2',
        'unit_price'    => 'decimal:2',
        'total_amount'  => 'decimal:2',
        'odometer'      => 'decimal:2',
    ];

    protected $attributes = [
        'source_type' => 'external_pump',
        'status'      => 'pending',
    ];

    public function settlement(){
        return $this->hasOne(TripSuspenseSettlement::class,'id','settlement_id');
    }

    public function trip()
    {
        return $this->belongsTo(TTrip::class, 'trip_id');
    }

    public function vehicle()
    {
        return $this->belongsTo(TVehicle::class, 'vehicle_id');
    }

    // public function driver()
    // {
    //     return $this->belongsTo(SalesEmployeeFlat::class, 'driver_id');
    // }


    public function driver()
    {
        return $this->belongsTo(
            SalesEmployeeFlat::class,
            'driver_id',     // Foreign key in this table
            'employeeId'    // Referenced column in SalesEmployeeFlat
        );
    }
    public function creator()
    {
        return $this->belongsTo(User::class, 'crBy');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'appBy');
    }

    public function accountLedgerName()
    {
        return $this->belongsTo(AccountLedgerName::class, 'head_id');
    }

    public function fuel()
    {
        return $this->belongsTo(Fuel::class, 'fuel_id');
    }


    public static function boot()
{
    parent::boot();

    static::creating(function ($model) {
        $nextId = ((int) self::max('id')) + 1;

        $model->voucher_no = 'OFD' . date('y') . date('m') . str_pad($nextId, 2, '0', STR_PAD_LEFT);
    });
}

}
