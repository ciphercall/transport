<?php

namespace App\Services\Transport;

use App\Models\FuelIssue;
use Illuminate\Support\Facades\DB;

class FuelIssueTripOdometerService
{
    public function syncTripReturnFullOdometer(FuelIssue $fuelIssue): void
    {
        /*
        |--------------------------------------------------------------------------
        | Only Trip Return Full fuel issue
        |--------------------------------------------------------------------------
        */
        $issueType = strtolower(trim((string) $fuelIssue->issue_type));
        $issueType = str_replace([' ', '-'], '_', $issueType);

        if ($issueType !== 'trip_return_full') {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Required data check
        |--------------------------------------------------------------------------
        */
        if (empty($fuelIssue->trip_id)) {
            return;
        }

        if ($fuelIssue->odometer === null || $fuelIssue->odometer === '') {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Update trip odometerEnd only if NULL
        |--------------------------------------------------------------------------
        | Existing odometerEnd value not updated.
        */
        DB::table('t_trips')
            ->where('id', $fuelIssue->trip_id)
            ->whereNull('odometerEnd')
            ->update([
                'odometerEnd' => $fuelIssue->odometer,
                'updated_at'  => now(),
            ]);
    }
}