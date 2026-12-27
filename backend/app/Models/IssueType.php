<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
class IssueType extends Model
{
    use SoftDeletes;

    protected $table = 'issue_types';

    protected $fillable = [
        // 'code',
        'name',
        'company_id',
        'category',
        'severity_default',
        'is_active',
        'sort_order',
        'description',
        'crBy',
        'appBy',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'severity_default' => 'integer',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
        'crBy' => 'integer',
        'appBy' => 'integer',
        'deleted_at' => 'datetime',
    ];

    public function company(){
        return $this->hasOne(Company::class,'id','company_id');
    }

    public function createdBy() {
        return $this->hasOne(User::class, 'id', 'crBy');
    }

    public function approvedBy() {
    return $this->hasOne(User::class, 'id', 'appBy');
    }


    protected static function booted(): void
    {
        static::creating(function (self $issueType) {
            //  code auto generate
            if (empty($issueType->code)) {

                $nextId = DB::selectOne(
                    "SELECT nextval(pg_get_serial_sequence('issue_types','id')) AS id"
                )->id;

                // id + code create set
                $issueType->id = (int) $nextId;
                $issueType->code = self::generateCode((int) $nextId); // IT-00001
            }
        });
    }

    public static function generateCode(int $id): string
    {
        return 'IT-' . str_pad((string) $id, 5, '0', STR_PAD_LEFT);
    }

}
