<?php

namespace App\Services\Transport;

use App\Models\TripSuspenseSettlement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use App\Services\Transport\TripSettlementAccountingService;
class TripSettlementStatusService
{
    public function __construct(
        private TripSettlementAccountingService $accountingService
    ) {}

    public function updateStatus(int $settlementId, string $status): TripSuspenseSettlement
    {
        return DB::transaction(function () use ($settlementId, $status) {
            $settlement = TripSuspenseSettlement::where('id', $settlementId)
                ->lockForUpdate()
                ->firstOrFail();

            $oldStatus = strtolower((string) $settlement->status);
            $newStatus = strtolower((string) $status);

            if ($oldStatus === 'settled' && $newStatus !== 'settled') {
                throw ValidationException::withMessages([
                    'status' => ['Already settled settlement cannot be changed.'],
                ]);
            }

            $settlement->status = $newStatus;
            $settlement->app_by = auth()->id();

            if (in_array($newStatus, ['approved', 'settled'], true)) {
                $settlement->approved_at = now();
            }

            $settlement->save();

            if ($newStatus === 'settled' && $oldStatus !== 'settled') {
                $this->markAllTripRelatedTablesAsSettled($settlement);

                $this->accountingService->postOnSettled(
                    $settlement->fresh(['trip', 'suspense', 'details'])
                );
            }

            if ($newStatus === 'pending' && $oldStatus !== 'pending') {
                if ($record = \App\Pcns\Events::settlement($settlement->id)) {
                    \App\Pcns\Outbox::emit('transport.trip.settlement_pending', $record);
                }
            } elseif ($newStatus === 'settled' && $oldStatus !== 'settled') {
                if ($record = \App\Pcns\Events::settlement($settlement->id)) {
                    \App\Pcns\Outbox::emit('transport.trip.settlement_completed', $record);
                }
            }

            return $settlement;
        });
    }

    private function markAllTripRelatedTablesAsSettled(TripSuspenseSettlement $settlement): void
    {
        $tripId = $settlement->trip_id;

        if (!$tripId) {
            throw ValidationException::withMessages([
                'trip_id' => ['Trip ID not found for this settlement.'],
            ]);
        }

        $userId = auth()->id();
        $now = now();

        // Main trip table
        $this->markTableSettledById('t_trips', $tripId, $userId, $now);

        // Related tables by trip_id
        $tripBasedTables = [
            'trip_supplier_bills',
            'trip_customer_bills',
            'trip_suspense_issues',
            'trip_expenses',
            't_fuel_issues',
            'trip_fuel_details',
        ];

        foreach ($tripBasedTables as $table) {
            $this->markTableSettledByTripId($table, $tripId, $userId, $now);
        }

        // Selected settlement details source wise update
        $details = $settlement->details()
            ->whereNotNull('source_type')
            ->whereNotNull('source_id')
            ->get(['source_type', 'source_id']);

        $sourceMap = [
            'suspense_issue' => 'trip_suspense_issues',
            'trip_expense'   => 'trip_expenses',
            'trip_fuel'      => 'trip_fuel_details',
            'fuel_issue'     => 't_fuel_issues',
            'supplier_bill'  => 'trip_supplier_bills',
            'customer_bill'  => 'trip_customer_bills',
        ];

        foreach ($details as $detail) {
            $sourceType = strtolower((string) $detail->source_type);
            $table = $sourceMap[$sourceType] ?? null;

            if ($table) {
                $this->markTableSettledById($table, (int) $detail->source_id, $userId, $now);
            }
        }
    }

    private function markTableSettledById(string $table, int $id, ?int $userId, $now): int
    {
        if (!Schema::hasTable($table)) {
            return 0;
        }

        if (!Schema::hasColumn($table, 'id')) {
            return 0;
        }

        if (!Schema::hasColumn($table, 'status')) {
            return 0;
        }

        return DB::table($table)
            ->where('id', $id)
            ->update($this->settledPayload($table, $userId, $now));
    }

    private function markTableSettledByTripId(string $table, int $tripId, ?int $userId, $now): int
    {
        if (!Schema::hasTable($table)) {
            return 0;
        }

        if (!Schema::hasColumn($table, 'status')) {
            return 0;
        }

        if (Schema::hasColumn($table, 'trip_id')) {
            $tripColumn = 'trip_id';
        } elseif (Schema::hasColumn($table, 'tripId')) {
            $tripColumn = 'tripId';
        } else {
            return 0;
        }

        return DB::table($table)
            ->where($tripColumn, $tripId)
            ->update($this->settledPayload($table, $userId, $now));
    }

    private function settledPayload(string $table, ?int $userId, $now): array
    {
        $payload = [
            'status' => 'settled',
        ];

        if (Schema::hasColumn($table, 'app_by')) {
            $payload['app_by'] = $userId;
        }

        if (Schema::hasColumn($table, 'approved_at')) {
            $payload['approved_at'] = $now;
        }

        if (Schema::hasColumn($table, 'settled_at')) {
            $payload['settled_at'] = $now;
        }

        if (Schema::hasColumn($table, 'updated_at')) {
            $payload['updated_at'] = $now;
        }

        if (Schema::hasColumn($table, 'modifiedBy')) {
            $payload['modifiedBy'] = $userId;
        }

        if (Schema::hasColumn($table, 'modified_by')) {
            $payload['modified_by'] = $userId;
        }

        return $payload;
    }
}
