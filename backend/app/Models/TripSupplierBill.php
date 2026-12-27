<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripSupplierBill extends Model
{
    use HasFactory;

    protected $table = 'trip_supplier_bills';

    protected $fillable = [
        'trip_id',
        'supplierId',
        'head_id',
        'date',
        'voucher_number',
        'amount',
        'note',
        'cr_by',
        'app_by',
        'status',
    ];

    // 🔗 Relations
    // public function trip(){
    //     return $this->hasOne(TTrip::class,'id','trip_id');
    // }

     public function trip()
    {
        return $this->belongsTo(TTrip::class, 'trip_id', 'id');
    }

    public function supplier(){
        return $this->hasOne(Dealer::class,'id','supplierId');
    }

    public function accountLedgerName()
    {
        return $this->hasOne(AccountLedgerName::class, 'id', 'head_id');
    }
    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }
}
