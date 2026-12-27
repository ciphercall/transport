<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripSuspenseSettlementDetail extends Model
{
    use HasFactory;

    protected $table = 'trip_suspense_settlement_details';

    protected $fillable = [
        'settlement_id',
        'source_type',
        'source_id',
        'amount',
        'note',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
    ];

    public function settlement()
    {
        return $this->belongsTo(TripSuspenseSettlement::class, 'settlement_id', 'id');
    }

    // optional source-wise relation helpers

    public function suspenseIssue()
    {
        return $this->belongsTo(TripSuspenseIssue::class, 'source_id', 'id');
            // ->where('source_type', 'suspense_issue');
    }

    public function tripExpense()
    {
        return $this->belongsTo(TripExpense::class, 'source_id', 'id');
            // ->where('source_type', 'trip_expense');
    }

    public function tripFuelDetail()
    {
        return $this->belongsTo(TripFuelDetail::class, 'source_id', 'id');
            // ->where('source_type', 'trip_fuel');
    }

    public function tripIncome()
    {
        return $this->belongsTo(TripIncome::class, 'source_id', 'id')
            ->where('source_type', 'income');
    }

    public function tripSupplierBill()
    {
        return $this->belongsTo(TripSupplierBill::class, 'source_id', 'id')
            ->where('source_type', 'supplier_bill');
    }

    public function tripCustomerBill()
    {
        return $this->belongsTo(TripCustomerBill::class, 'source_id', 'id')
            ->where('source_type', 'customer_bill');
    }
}