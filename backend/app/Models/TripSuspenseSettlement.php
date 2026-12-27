<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TripSuspenseSettlement extends Model
{
    use HasFactory;

    protected $table = 'trip_suspense_settlements';

    protected $fillable = [
        'trip_id',
        'driver_id',
        'vehicle_id',
        'suspense_id',
        'settlement_date',
        'advance_amount',
        'expense_total',
        'return_amount',
        'payable_amount',
        'fuel_total',
        'used_total',
        'cash_return_received',
        'cash_paid_to_driver',
        'driver_due_carried',
        'driver_payable_carried',
        'approved_at',
        'payable_id',
        'receivable_id',
        'payment_method',
        'note',
        'cr_by',
        'app_by',
        'status',
    ];

    protected $casts = [
        // 'settlement_date'         => 'date',
        'advance_amount'          => 'decimal:2',
        'expense_total'           => 'decimal:2',
        'return_amount'           => 'decimal:2',
        'payable_amount'          => 'decimal:2',
        'fuel_total'              => 'decimal:2',
        'used_total'              => 'decimal:2',
        'cash_return_received'    => 'decimal:2',
        'cash_paid_to_driver'     => 'decimal:2',
        'driver_due_carried'      => 'decimal:2',
        'driver_payable_carried'  => 'decimal:2',
        'approved_at'             => 'datetime',
    ];

    // Relations
    public function trip()
    {
        return $this->belongsTo(TTrip::class, 'trip_id', 'id');
    }

    public function vehicle()
    {
        return $this->belongsTo(TVehicle::class, 'vehicle_id', 'id');
    }

    public function employee()
    {
        return $this->belongsTo(SalesEmployeeFlat::class, 'driver_id', 'employeeId');
    }

    public function suspense()
    {
        return $this->belongsTo(TripSuspenseIssue::class, 'suspense_id', 'id');
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'cr_by', 'id');
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'app_by', 'id');
    }

    public function payableLedger()
    {
        return $this->belongsTo(AccountLedgerName::class, 'payable_id', 'id');
    }

    public function receivableLedger()
    {
        return $this->belongsTo(AccountLedgerName::class, 'receivable_id', 'id');
    }

    public function details()
    {
        return $this->hasMany(TripSuspenseSettlementDetail::class, 'settlement_id', 'id');
    }

    // public function trip_expenses()
    // {
    //     return $this->hasMany(TripExpense::class, 'trip_id', 'trip_id')
    //         ->whereColumn('driver_id', 'trip_suspense_settlements.driver_id')
    //         ->whereColumn('vehicle_id', 'trip_suspense_settlements.vehicle_id')
    //         ->with(['accountLedgerName', 'trip', 'employee', 'vehicle', 'bank']);
    // }


    public function trip_expenses()
    {
        return $this->hasMany(TripExpense::class, 'settlement_id', 'id')
            ->with(['accountLedgerName', 'trip', 'employee', 'vehicle', 'bank']);
    }
}