<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TVehicle extends Model
{
    use HasFactory, SoftDeletes;
    protected $guarded = ['id'];
    protected $table = 't_vehicles';

    protected $fillable = [
        'tVehicleNo',
        'companyId',
        'vehicleTypeId',
        'gpsDeviceId',
        'vehicleModelId',
        'vehicleSize',
        'vehicleCc',
        'purchaseDate',
        'regNo',
        'numberPlate',
        'chassisNumber',
        'engineNo',
        'color',
        'tyreSize',
        'ownership',
        'simNumber',
        'bodyType',
        'capacity',
        'capacityUnit',
        'fuelType',
        'fuelTankCapacity',
        'odometerUnit',
        'currentOdometer',
        'fuelTypeDetails',
        'notes',
        'crBy',
        'appBy',
        'status',
        'totalKm',
        'totalExp',
        'totalFuel',
        'driverId',
        'helperId',
        'rent',
    ];

    protected $casts = [
        'purchaseDate' => 'date',
        'capacity' => 'decimal:3',
        'fuelTankCapacity' => 'decimal:2',
        'fuelType' => 'array',   // ✅ JSON
        'totalKm'   => 'decimal:2',
        'totalExp'  => 'decimal:2',
        'totalFuel' => 'decimal:2',
        'rent' => 'decimal:2',
    ];

    public function documents()
    {
        return $this->hasMany(TVehicleDocument::class, 'vehicleId', 'id');
    }

    /**
     * 🏢 Relationship: Company (if exists)
     */
    // public function company()
    // {
    //     return $this->belongsTo(Company::class, 'companyId', 'id');
    // }

    public function company(){
        return $this->hasOne(Company::class,'id','companyId');
    }

    public function vehicleType(){
        return $this->hasOne(TVehicleCategory::class,'id','vehicleTypeId');
    }

    public function driver(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','driverId');
    }

    public function helper(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','helperId');
    }

    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'crBy');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'appBy');
      }

}
