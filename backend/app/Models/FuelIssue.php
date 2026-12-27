<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FuelIssue extends Model
{

    protected $table = 't_fuel_issues';
    protected $fillable = [
        'company_id', 'station_id', 'fuel_name', 'vehicle_id', 'driver_id','trip_id', 'product_id',
        'issue_date', 'issue_voucher', 'quantity', 'unit_price',
        'odometer', 'issue_type', 'remarks','status',
        'ledger_id', 'cr_by', 'app_by'
    ];

    public function fuel()
    {
        return $this->belongsTo(Fuel::class, 'fuel_name', 'id');
    }

    public function company()
    {
        return $this->belongsTo(Company::class, 'company_id', 'id');
    }

    public function trip()
    {
        return $this->belongsTo(TTrip::class, 'trip_id', 'id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id', 'id');
    }

    public function sector()
    {
        return $this->belongsTo(Sector::class, 'station_id', 'id');
    }

    public function vehicle()
    {
        return $this->belongsTo(TVehicle::class, 'vehicle_id', 'id');
    }

    // public function employee()
    // {
    //     return $this->belongsTo(SalesEmployeeFlat::class, 'driver_id', 'employeeId');
    // }

    public function employee()
    {
        return $this->belongsTo(
            SalesEmployeeFlat::class,
            'driver_id',     // Foreign key in this table
            'employeeId'    // Referenced column in SalesEmployeeFlat
        );
    }

    public function ledgerName()
    {
        return $this->belongsTo(AccountLedgerName::class, 'ledger_id', 'id');
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'cr_by', 'id');
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'app_by', 'id');
    }

        // issue_voucher unique auto create
    public static function boot()
    {
        parent::boot();

        static::creating(function ($model) {

            $model->issue_voucher = 'FIV' . date('y') . date('m') . str_pad(self::max('id') + 1, 4, '0', STR_PAD_LEFT);
        });
    }
}
