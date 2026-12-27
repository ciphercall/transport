<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TVehicleKmplSet extends Model
{
    use HasFactory;
    protected $fillable = [
        'company_id', 'vehicle_id', 'record_date',
        'employee_id', 'remarks', 'status',
        'cr_by','app_by'
    ];


    // 🔗 Relations
    public function company(){
        return $this->hasOne(Company::class,'id','company_id');
    }
    public function vehicle(){
        return $this->hasOne(TVehicle::class,'id','vehicle_id');
    }
    public function employee(){
        return $this->hasOne(SalesEmployeeFlat::class,'employeeId','employee_id');
    }
    public function createdBy()
    {
        return $this->hasOne(User::class, 'id', 'cr_by');
    }

    public function approvedBy()
    {
        return $this->hasOne(User::class, 'id', 'app_by');
    }

      // Define relationship to TVehicleKmplDetail
      public function details()
      {
          return $this->hasMany(TVehicleKmplDetail::class, 'kmpl_set_id');
      }

}
