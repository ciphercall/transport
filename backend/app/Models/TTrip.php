<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use App\Models\TripSuspenseSettlement;

class TTrip extends Model
{
    use HasFactory;

    protected $table = 't_trips';

    /**
     * The attributes that are mass assignable.
     */
    // protected $fillable = [
    //     // --- Company ---
    //     'companyId',

    //     // --- Booking basics ---
    //     'tripType',
    //     // 'voucherNumber',
    //     // 'challanNumber',
    //     'tripTitle',
    //     // 'orderNo',
    //     // 'gatePassNo',
    //     // --- Timing ---
    //     'startDateTime',
    //     'unloadDateTime',

    //     // --- Points summary ---
    //     'loadPointIds',
    //     'unloadPointIds',

    //     // --- Vehicle arrangement ---
    //     'vehicleArrangement',
    //     'vehicleId',
    //     // 'outsideVendorId',
    //     'vehicleNumber',
    //     // 'outsideDriverInfo',
    //     // 'outsideHelperInfo',

    //     // --- Crew ---
    //     // 'driverId',
    //     // 'helperId',

    //     // --- Cargo ---
    //     // 'goods',
    //     'qty',
    //     'unitId',
    //     // 'box',
    //     // 'productIds',

    //     // --- Buyer / Reference ---
    //     'customerId',
    //     'customerName',
    //     'referencePhone',

    //     // --- Supplier ---
    //     // 'supplierId',

    //     // --- Notes & accounting ---
    //     // 'note',

    //     // --- Bills ---
    //     // 'totalSupplierBill',
    //     // 'totalCustomerBill',

    //     // --- Status & audit ---
    //     // 'crBy',
    //     // 'appBy',
    //     // 'status',
    //     // 'createdBy',
    //     // 'updatedBy',
    // ];
    protected $fillable = [
    'companyId','tripType','voucherNumber','challanNumber','tripTitle','orderNo','gatePassNo',
    'startDateTime','unloadDateTime',
    'loadPointIds','unloadPointIds',

    'vehicleArrangement','vehicleId','outsideVehicleType','outsideVehicleSize','vehicleNumber',
    'outsideDriverInfo','outsideHelperInfo',

    'tripSuspensAmount',
    'tank_capacity',
    'opening_fuel_qty',
    'opening_fuel_is_full',
    'closing_fill_qty',
    'closing_remaining_qty',
    'trip_fuel_consumed_qty',
    'trip_fuel_avg_rate',
    'trip_fuel_total_cost',
    'trip_km',
    'avg_mileage',
    'fuel_calc_method',
    'driverId','helperId',

    'goods','qty','unitId','productIds',

    'customerId','customerName','referencePhone',
    'supplierId','note',

    'totalSupplierBill','totalCustomerBill',

    'odometerStart','odometerEnd',

    'crBy','appBy','status','createdBy','updatedBy',
    ];

    /**
     * Casts for automatic JSON and date conversions
     */
    protected $casts = [
       'loadPointIds'   => 'array',  // jsonb
        'unloadPointIds' => 'array',  // jsonb
        'productIds'     => 'array',  // jsonb

        'startDateTime'  => 'datetime',
        'unloadDateTime' => 'datetime',

        'tripSuspensAmount' => 'decimal:3',
        'qty'               => 'decimal:3',
        'odometerStart'     => 'decimal:3',
        'odometerEnd'       => 'decimal:3',
        'totalSupplierBill' => 'decimal:2',
        'totalCustomerBill' => 'decimal:2',

        'tank_capacity'          => 'decimal:2',
        'opening_fuel_qty'       => 'decimal:2',
        'opening_fuel_is_full'   => 'boolean',
        'closing_fill_qty'       => 'decimal:2',
        'closing_remaining_qty'  => 'decimal:2',
        'trip_fuel_consumed_qty' => 'decimal:2',
        'trip_fuel_avg_rate'     => 'decimal:4',
        'trip_fuel_total_cost'   => 'decimal:2',
        'trip_km'                => 'decimal:2',
        'avg_mileage'            => 'decimal:4',
        'fuel_calc_method'       => 'string',
    ];

    /**
     * Default attributes
     */
    protected $attributes = [
        'status' => 'draft',
        'vehicleArrangement' => 'ownVehicle',
        'opening_fuel_is_full' => true,
        'fuel_calc_method'     => 'full_to_full',
    ];

     // ✅ Relations (picture tables)
     public function supplierBills()
     {
         return $this->hasMany(TripSupplierBill::class, 'trip_id');
     }

        public function customerBills()
    {
        return $this->hasMany(TripCustomerBill::class, 'trip_id');
    }

     public function incomes()
     {
         return $this->hasMany(TripIncome::class, 'trip_id');
     }

     public function expenses()
     {
         return $this->hasMany(TripExpense::class, 'trip_id');
     }

     public function fuels()
     {
         return $this->hasMany(FuelIssue::class, 'trip_id');
     }

     public function suspenseIssues()
     {
         return $this->hasMany(TripSuspenseIssue::class, 'trip_id');
     }

     public function points()
     {
         return $this->hasMany(TTripPoint::class, 'trip_id');
     }
    public function vehicleInfo() {
        return $this->belongsTo(TVehicle::class, 'vehicleId');
    }

    // public function driverInfo() {
    //     return $this->belongsTo(SalesEmployeeFlat::class, 'driverId');
    // }

    // public function helperInfo() {
    //     return $this->belongsTo(SalesEmployeeFlat::class, 'helperId');
    // }


        public function driverInfo()
    {
        return $this->belongsTo(
            SalesEmployeeFlat::class,
            'driverId',     // Foreign key in this table
            'employeeId'    // Referenced column in SalesEmployeeFlat
        );
    }

    public function helperInfo()
    {
        return $this->belongsTo(
            SalesEmployeeFlat::class,
            'helperId',     // Foreign key in this table
            'employeeId'    // Referenced column in SalesEmployeeFlat
        );
    }

    public function customerInfo() {
        return $this->belongsTo(Dealer::class, 'customerId');
    }

    public function unit() {
        return $this->belongsTo(Unit::class, 'unitId');
    }


        public function creator()
    {
        return $this->belongsTo(User::class, 'crBy');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'appBy');
    }

    public function customerBillHeadTotals()
    {
        return $this->hasMany(TripCustomerBill::class, 'trip_id')
            ->select([
                'trip_id',
                'head_id',
                DB::raw('SUM(amount) as head_amount'),
            ])
            // চাইলে শুধু approved ধরতে পারেন:
            // ->where('status', 'approved')
            ->groupBy('trip_id', 'head_id')
            ->with('accountLedgerName:id,name'); // head name
    }
    public function accountLedgerName()
    {
        return $this->belongsTo(AccountLedgerName::class, 'head_id');
    }

    public function tripFuelDetails()
{
    return $this->hasMany(TripFuelDetail::class, 'trip_id');
}

public function kmpls()
{
    return $this->hasMany(TVehicleKmplSet::class, 'vehicle_id', 'vehicleId');
}



// settlements
public function suspenseSettlements()
{
    return $this->hasMany(TripSuspenseSettlement::class, 'trip_id');
}

// public function latestSuspenseSettlement()
// {
//     return $this->hasOne(TripSuspenseSettlement::class, 'trip_id')->latestOfMany();
// }

public function latestSuspenseSettlement()
{
    return $this->hasOne(TripSuspenseSettlement::class, 'trip_id')->ofMany('id', 'max');
}

// settlements

    public function getTripCodeAttribute()
{
    return 'TP-' . str_pad($this->id, 4, '0', STR_PAD_LEFT);
}

}
