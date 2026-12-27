<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripSuspenseIssue extends Model
{
    use HasFactory;

    protected $table = 'trip_suspense_issues';

    protected $fillable = [
        'trip_id',
        'driver_id',
        'vehicle_id',
        'voucher_number',
        'issue_date',
        'advance_amount',
        'payment_method',
        'account_head',
        'purpose',
        'paymentHead_id',
        'settled_amount',
        'remaining_amount',
        'settled_at',
        'cr_by',
        'app_by',
        'status',
    ];

    protected $casts = [
        // 'issue_date'        => 'date',
        'advance_amount'    => 'decimal:2',
        'settled_amount'    => 'decimal:2',
        'remaining_amount'  => 'decimal:2',
        // 'settled_at'        => 'datetime',
    ];

       // 🔗 Relations
    // public function trip(){
    //     return $this->hasOne(TTrip::class,'id','trip_id');
    // }

        public function trip()
    {
        return $this->belongsTo(TTrip::class, 'trip_id', 'id');
    }
    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','driver_id');
    }
    public function accountLedgerName()
    {
        return $this->hasOne(AccountLedgerName::class, 'id', 'account_head');
    }

    public function bank(){
        return $this->hasOne(AccountLedgerName::class,'id','paymentHead_id');
    }


    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }

       // Trip Suspense voucher no unique auto create
    public static function boot()
    {
        parent::boot();

        static::creating(function ($model) {

            $model->voucher_number = 'TSI' . date('y') . date('m') . str_pad(self::max('id') + 1, 4, '0', STR_PAD_LEFT);
        });
    }
}
