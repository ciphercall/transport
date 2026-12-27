<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TVehicleFuelBalance extends Model
{
    use HasFactory;

    protected $table = 'vehicle_fuel_balances';

    protected $fillable = [
        'vehicle_id',
        'fuel_id',
        'current_qty',
        'avg_rate',
        'total_value',
        'last_trip_id',
        'last_issue_id',
        'last_external_fuel_detail_id',
        'status',
    ];

    protected $casts = [
        'vehicle_id'                    => 'integer',
        'fuel_id'                       => 'integer',
        'current_qty'                   => 'decimal:2',
        'avg_rate'                      => 'decimal:4',
        'total_value'                   => 'decimal:2',
        'last_trip_id'                  => 'integer',
        'last_issue_id'                 => 'integer',
        'last_external_fuel_detail_id'  => 'integer',
    ];

    protected $attributes = [
        'current_qty' => 0,
        'avg_rate'    => 0,
        'total_value' => 0,
        'status'      => 'active',
    ];

    public function vehicleInfo()
    {
        return $this->belongsTo(TVehicle::class, 'vehicle_id');
    }

    public function fuelInfo()
    {
        return $this->belongsTo(FuelIssue::class, 'fuel_id');
    }
}
