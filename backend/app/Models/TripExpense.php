<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripExpense extends Model
{
    use HasFactory;

    protected $table = 'trip_expenses';

    protected $fillable = [
        'trip_id',
        'expense_head_id',
        'driver_id',
        'vehicle_id',
        'date',
        'amount',
        'payment_method',
        'paymentHead_id',
        'voucher_number',
        'note',
        'settlement_id',
        'settled_at',
        'cr_by',
        'app_by',
        'status',
    ];

    // 🔗 Relations
    public function trip(){
        return $this->hasOne(TTrip::class,'id','trip_id');
    }
    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }

    public function settlement(){
        return $this->hasOne(TripSuspenseSettlement::class,'id','settlement_id');
    }

    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','driver_id');
    }
    public function accountLedgerName()
    {
        return $this->hasOne(AccountLedgerName::class, 'id', 'expense_head_id');
    }
    public function payableAccountLedgerName()
    {
        return $this->hasOne(AccountLedgerName::class, 'id', 'paymentHead_id');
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

    // Trip Expense voucher no unique auto create

    public static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->voucher_number) || $model->voucher_number == 0) {
                $nextId = ((int) self::max('id')) + 1;

                $model->voucher_number = 'TV' . date('y') . date('m') . str_pad($nextId, 2, '0', STR_PAD_LEFT);
            }
        });
    }

}