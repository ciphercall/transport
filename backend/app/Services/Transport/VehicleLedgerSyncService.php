<?php

namespace App\Services\Transport;

use App\Models\TVehicle;
use App\Models\TVehicleMaintenanceJob;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class VehicleLedgerSyncService
{
    /**
     * Sync vehicle maintenance ledger/cost summary.
     *
     * This service is safe:
     * - If vehicle table column exists, it updates.
     * - If column does not exist, it skips without error.
     */
    public function syncVehicleLedgerCost(TVehicle $vehicle): array
    {
        $vehicleId = (int) $vehicle->id;

        $vehicleTable = $vehicle->getTable();
        $jobTable = (new TVehicleMaintenanceJob())->getTable();

        $completedQuery = TVehicleMaintenanceJob::query()
            ->where('vehicle_id', $vehicleId)
            ->whereRaw('LOWER(status) = ?', ['completed']);

        $totalCost = (float) (clone $completedQuery)
            ->selectRaw('COALESCE(SUM(grand_total), 0) as total')
            ->value('total');

        $completedCount = (int) (clone $completedQuery)->count();

        $lastCompletedJob = (clone $completedQuery)
            ->when(Schema::hasColumn($jobTable, 'date'), function ($q) {
                $q->orderByDesc('date');
            })
            ->orderByDesc('id')
            ->first();

        $updates = [];

        // Common possible columns - only update if column exists
        if (Schema::hasColumn($vehicleTable, 'maintenance_cost')) {
            $updates['maintenance_cost'] = $totalCost;
        }

        if (Schema::hasColumn($vehicleTable, 'total_maintenance_cost')) {
            $updates['total_maintenance_cost'] = $totalCost;
        }

        if (Schema::hasColumn($vehicleTable, 'maintenance_total')) {
            $updates['maintenance_total'] = $totalCost;
        }

        if (Schema::hasColumn($vehicleTable, 'maintenance_job_count')) {
            $updates['maintenance_job_count'] = $completedCount;
        }

        if ($lastCompletedJob) {
            if (Schema::hasColumn($vehicleTable, 'last_maintenance_job_id')) {
                $updates['last_maintenance_job_id'] = $lastCompletedJob->id;
            }

            if (Schema::hasColumn($vehicleTable, 'last_maintenance_date')) {
                $updates['last_maintenance_date'] = $lastCompletedJob->date ?? $lastCompletedJob->created_at;
            }
        }

        if (!empty($updates)) {
            DB::table($vehicleTable)
                ->where('id', $vehicleId)
                ->update(array_merge($updates, [
                    'updated_at' => now(),
                ]));
        }

        return [
            'vehicle_id'       => $vehicleId,
            'total_cost'       => $totalCost,
            'completed_count'  => $completedCount,
            'last_job_id'      => $lastCompletedJob?->id,
            'updated_columns'  => array_keys($updates),
            'synced'           => true,
        ];
    }
}
