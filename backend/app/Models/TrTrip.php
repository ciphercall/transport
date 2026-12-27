<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TrTrip extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 't_trips';
    protected $guarded = ['id'];

    protected $casts = [
        'startDateTime' => 'datetime',
        'unloadDateTime' => 'datetime',
        'loadPointIds' => 'array',
        'unloadPointIds' => 'array',
        'productIds' => 'array',
        'totalSupplierBill' => 'decimal:2',
        'totalCustomerBill' => 'decimal:2',
    ];
}