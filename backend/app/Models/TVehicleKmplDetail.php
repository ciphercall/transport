<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TVehicleKmplDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'kmpl_set_id', 'fuel_type', 'standard_kmpl', 'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'standard_kmpl' => 'decimal:2',
    ];

    // 🔗 Relations

    public function kmplSet()
    {
        return $this->belongsTo(TVehicleKmplSet::class, 'kmpl_set_id');
    }
}