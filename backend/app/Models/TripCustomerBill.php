<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripCustomerBill extends Model
{
    use HasFactory;

    protected $table = 'trip_customer_bills';

    protected $fillable = [
        'trip_id',
        'customer_id',
        'head_id',
        'date',
        'voucher_number',
        'amount',
        'tripType',
        'phoneNumber',
        'loadPointIds',
        'unloadPointIds',
        'referenceName',
        'note',
        'cr_by',
        'app_by',
        'status',
    ];


     /**
     * Casts for automatic JSON and date conversions
     */
    protected $casts = [
        'loadPointIds'   => 'array',  // jsonb
         'unloadPointIds' => 'array',  // jsonb
     ];

    // 🔗 Relations
    // public function trip(){
    //     return $this->hasOne(TTrip::class,'id','trip_id');
    // }
    // public function customer(){
    //     return $this->hasOne(Dealer::class,'id','customer_id');
    // }

    // public function accountLedgerName()
    // {
    //     return $this->hasOne(AccountLedgerName::class, 'id', 'head_id');
    // }


    // public function trip()
    // {
    //     return $this->belongsTo(TTrip::class, 'trip_id', 'id');
    // }

    public function trip()
    {
        return $this->belongsTo(TTrip::class, 'trip_id', 'id');
    }

    public function customer()
    {
        return $this->belongsTo(Dealer::class, 'customer_id', 'id');
    }

    public function accountLedgerName()
    {
        return $this->belongsTo(AccountLedgerName::class, 'head_id', 'id');
    }


     public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }
}