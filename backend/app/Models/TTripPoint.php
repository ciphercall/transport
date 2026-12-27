<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TTripPoint extends Model
{
    use HasFactory;

    protected $table = 't_trip_points';

    protected $fillable = [
        'trip_id',
        'area_id',
        'point_type',
        'loadUnloadSequence',
        'reach_time',
        'leave_time',
        'note',
        'cr_by',
        'app_by',
        'status',
    ];

    // 🔗 Relationships
    public function trip(){
        return $this->hasOne(TTrip::class,'id','trip_id');
    }
    public function area(){
        return $this->hasOne(SettingArea::class,'id','area_id');
    }

    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'cr_by');
      }

      public function approvedBy() {
        return $this->hasOne(User::class, 'id', 'app_by');
      }
}