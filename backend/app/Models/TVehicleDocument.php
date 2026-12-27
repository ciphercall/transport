<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class TVehicleDocument extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 't_vehicle_documents';
    protected $guarded = ['id'];
    protected $appends = ['file_url', 'file_missing'];

    // public function getFileUrlAttribute()
    // {
    //     if (!$this->filePath) return null;

    //     // Returns absolute full URL
    //     return url(Storage::url($this->filePath));
    // }
    /**
     * Absolute URL so the frontend never has to guess the origin (a missing
     * VITE_BACKEND_URL used to produce a relative /storage path that 404'd and
     * was reported as a CORS error). Null when the file is genuinely absent.
     */
    public function getFileUrlAttribute()
    {
        if (! $this->filePath) {
            return null;
        }

        if (! \App\Support\StorageGuard::exists($this->filePath)) {
            return null;
        }

        return url(Storage::url($this->filePath));
    }

    /**
     * True when a path is recorded but the file is missing from disk.
     */
    public function getFileMissingAttribute(): bool
    {
        return filled($this->filePath) && ! \App\Support\StorageGuard::exists($this->filePath);
    }


    protected $casts = [
        'issueDate' => 'date',
        'expiryDate' => 'date',
    ];

    public function vehicle()
    {
        return $this->belongsTo(TVehicle::class, 'vehicleId');
    }
    public function vehicleInfo()
    {
        return $this->belongsTo(TVehicle::class, 'vehicleId', 'id');
    }

    public function createdBy()
    {
        return $this->hasOne(User::class, 'id', 'crBy');
    }

    public function approvedBy()
    {
        return $this->hasOne(User::class, 'id', 'appBy');
    }
}
