<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripIncome extends Model
{
    use HasFactory;

    protected $table = 'trip_incomes';

    protected $fillable = [
        'trip_id',
        'customer_id',
        'vehicle_id',
        'driver_id',
        'voucher_number',
        'income_date',
        'income_head_id',
        'income_amount',
        'payment_method',
        'paymentHead_id',
        'note',
        'cr_by',
        'app_by',
        'status',
    ];

    // 🔗 Relationships // 🔗 Relations
       public function trip(){
        return $this->hasOne(TTrip::class,'id','trip_id');
    }

    public function customer(){
        return $this->hasOne(Dealer::class,'id', 'customer_id');
    }

    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','driver_id');
    }

    public function incomeHead()
    {
        return $this->hasOne(AccountLedgerName::class, 'id', 'income_head_id');
    }

    public function bank(){
        return $this->hasOne(BankList::class,'id','paymentHead_id');
    }

    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }

}