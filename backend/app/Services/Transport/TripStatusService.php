<?php

namespace App\Services\Transport;

use App\Models\TTrip;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TripStatusService
{
    public function updateStatus(int|string $id, array $data): TTrip
    {
        DB::beginTransaction();

        try {
            /** @var TTrip $trip */
            $trip = TTrip::lockForUpdate()->findOrFail($id);

            $oldStatus = $this->normalizeStatus($trip->status);
            $newStatus = $this->normalizeStatus($data['status'] ?? null);

            /*
            |--------------------------------------------------------------------------
            | Delivered trip lock
            |--------------------------------------------------------------------------
            | Delivered trip not cancelled/update .
            */
            if ($oldStatus === 'delivered') {
                $this->businessError('Delivered trip status cannot be changed anymore.');
            }

            $this->validateTransition($oldStatus, $newStatus);

            /*
            |--------------------------------------------------------------------------
            | Cancel validation
            |--------------------------------------------------------------------------
            */
            if ($newStatus === 'cancelled') {
                $this->ensureTripCanBeCancelled($trip->id);
            }

            /*
            |--------------------------------------------------------------------------
            | Date parse
            */
            $startDateTime = !empty($data['startDateTime'])
                ? $this->parseTripDate($data['startDateTime'])
                : null;

            $unloadDateTime = !empty($data['unloadDateTime'])
                ? $this->parseTripDate($data['unloadDateTime'])
                : null;

            $odoStart = array_key_exists('odometerStart', $data)
                ? $data['odometerStart']
                : null;

            $odoEnd = array_key_exists('odometerEnd', $data)
                ? $data['odometerEnd']
                : null;

            $this->validateDateAndOdometer(
                trip: $trip,
                newStatus: $newStatus,
                startDateTime: $startDateTime,
                unloadDateTime: $unloadDateTime,
                odoStart: $odoStart,
                odoEnd: $odoEnd
            );

            /*
            |--------------------------------------------------------------------------
            | Update trip master status
            |--------------------------------------------------------------------------
            */
            $updateData = [
                'status'    => $newStatus,
                'appBy'     => auth()->id(),
                'updatedBy' => auth()->id(),
            ];

            if ($startDateTime) {
                $updateData['startDateTime'] = $startDateTime;
            }

            if ($unloadDateTime) {
                $updateData['unloadDateTime'] = $unloadDateTime;
            }

            if ($odoStart !== null) {
                $updateData['odometerStart'] = $odoStart;
            }

            if ($odoEnd !== null) {
                $updateData['odometerEnd'] = $odoEnd;
            }

            if (array_key_exists('note', $data) && $data['note'] !== null) {
                $updateData['note'] = $data['note'];
            }

            $trip->update($updateData);

            /*
            |--------------------------------------------------------------------------
            | Delivered হলে related records auto approved
            |--------------------------------------------------------------------------
            | Trip delivered হলে নিচের table গুলার same trip_id data auto approved হবে:
            | 1. trip_customer_bills
            | 2. trip_supplier_bills
            | 3. trip_fuel_details
            | 4. trip_suspense_issues
            */
            if ($newStatus === 'delivered') {
                $this->approveRelatedRecords($trip->id);

                // delivered হলে fuel calculation auto update হবে
                $trip->refresh();
                $this->calculateTripFuelInfo($trip);
            }

            /*
            |--------------------------------------------------------------------------
            | Cancelled হলে related records auto declined
            |--------------------------------------------------------------------------
            | Approved suspense থাকলে উপরের ensureTripCanBeCancelled() cancel block করবে.
            | Approved suspense না থাকলে related records declined হবে.
            */
            if ($newStatus === 'cancelled') {
                $this->declineRelatedRecords($trip->id);
            }

            /*
            |--------------------------------------------------------------------------
            | Totals recalc approved-only
            |--------------------------------------------------------------------------
            | Cancelled হলে related bills declined হয়ে যাবে, তাই total 0 হবে.
            */
            $this->recalculateTripTotals($trip);

            $trip->refresh();

            if (in_array($newStatus, ['delivered', 'cancelled'], true)) {
                $vehicleId = (int) ($trip->vehicleId ?? 0);

                if ($vehicleId > 0) {
                    $this->syncVehicleTotals($vehicleId);
                }
            }

            if (config('pcns.enabled')) {
                $eventKey = null;
                if ($newStatus === 'cancelled' && $oldStatus !== 'cancelled') {
                    $eventKey = 'transport.trip.cancelled';
                } elseif ($oldStatus === 'draft' && $newStatus === 'booked') {
                    $eventKey = 'transport.trip.approval_requested';
                } elseif ($oldStatus === 'booked' && $newStatus === 'inTransit') {
                    $eventKey = 'transport.trip.approved';
                }
                if ($eventKey && ($record = \App\Pcns\Events::trip($trip->id))) {
                    \App\Pcns\Outbox::emit($eventKey, $record);
                }
            }

            DB::commit();

            return $this->loadTripForResponse($trip->id);

        } catch (\Throwable $e) {
            DB::rollBack();
            throw $e;
        }
    }

    // private function approveRelatedRecords(int $tripId): void
    // {
    //     $approvedBy = auth()->id();
    //     $now = now();

    //     DB::table('trip_customer_bills')
    //         ->where('trip_id', $tripId)
    //         ->update([
    //             'status'     => 'approved',
    //             'app_by'     => $approvedBy,
    //             'updated_at' => $now,
    //         ]);

    //     DB::table('trip_supplier_bills')
    //         ->where('trip_id', $tripId)
    //         ->update([
    //             'status'     => 'approved',
    //             'app_by'     => $approvedBy,
    //             'updated_at' => $now,
    //         ]);

    //     DB::table('trip_fuel_details')
    //         ->where('trip_id', $tripId)
    //         ->whereNull('deleted_at')
    //         ->update([
    //             'status'     => 'approved',
    //             'appBy'      => $approvedBy,
    //             'updated_at' => $now,
    //         ]);

    //     DB::table('trip_suspense_issues')
    //         ->where('trip_id', $tripId)
    //         ->update([
    //             'status'     => 'approved',
    //             'app_by'     => $approvedBy,
    //             'updated_at' => $now,
    //         ]);
    // }


    private function approveRelatedRecords(int $tripId): void
{
    $approvedBy = auth()->id();
    $now = now();

    DB::table('trip_customer_bills')
        ->where('trip_id', $tripId)
        ->update([
            'status'     => 'approved',
            'app_by'     => $approvedBy,
            'updated_at' => $now,
        ]);

    DB::table('trip_supplier_bills')
        ->where('trip_id', $tripId)
        ->update([
            'status'     => 'approved',
            'app_by'     => $approvedBy,
            'updated_at' => $now,
        ]);

    DB::table('trip_fuel_details')
        ->where('trip_id', $tripId)
        ->whereNull('deleted_at')
        ->update([
            'status'     => 'approved',
            'appBy'      => $approvedBy,
            'updated_at' => $now,
        ]);

    DB::table('trip_suspense_issues')
        ->where('trip_id', $tripId)
        ->update([
            'status'     => 'approved',
            'app_by'     => $approvedBy,
            'updated_at' => $now,
        ]);

    /*
     |--------------------------------------------------------------------------
     | Trip delivered হলে trip_expenses auto authorized
     |--------------------------------------------------------------------------
     */
    DB::table('trip_expenses')
        ->where('trip_id', $tripId)
        ->update([
            'status'     => 'authorized',
            'app_by'     => $approvedBy,
            'updated_at' => $now,
        ]);
}

    private function declineRelatedRecords(int $tripId): void
    {
        $declinedBy = auth()->id();
        $now = now();

        DB::table('trip_customer_bills')
            ->where('trip_id', $tripId)
            ->update([
                'status'     => 'declined',
                'app_by'     => $declinedBy,
                'updated_at' => $now,
            ]);

        DB::table('trip_supplier_bills')
            ->where('trip_id', $tripId)
            ->update([
                'status'     => 'declined',
                'app_by'     => $declinedBy,
                'updated_at' => $now,
            ]);

        DB::table('trip_fuel_details')
            ->where('trip_id', $tripId)
            ->whereNull('deleted_at')
            ->update([
                'status'     => 'declined',
                'appBy'      => $declinedBy,
                'updated_at' => $now,
            ]);

        DB::table('trip_suspense_issues')
            ->where('trip_id', $tripId)
            ->update([
                'status'     => 'declined',
                'app_by'     => $declinedBy,
                'updated_at' => $now,
            ]);

        DB::table('trip_expenses')
            ->where('trip_id', $tripId)
            ->update([
                'status'     => 'declined',
                'app_by'     => $declinedBy,
                'updated_at' => $now,
            ]);

        DB::table('trip_suspense_settlements')
            ->where('trip_id', $tripId)
            ->update([
                'status'     => 'declined',
                'app_by'     => $declinedBy,
                'updated_at' => $now,
            ]);
    }

    private function ensureTripCanBeCancelled(int $tripId): void
    {
        $hasApprovedSuspense = DB::table('trip_suspense_issues')
            ->where('trip_id', $tripId)
            ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved'])
            ->exists();

        if ($hasApprovedSuspense) {
            $this->businessError(
                'This trip cannot be cancelled because suspense issue is already approved.'
            );
        }
    }


private function calculateTripFuelInfo(TTrip $trip): void
{
    $trip->refresh();

    $odometerStart = $this->toFloat($trip->odometerStart);
    $odometerEnd   = $this->toFloat($trip->odometerEnd);

    $tripKm = 0;

    if ($odometerEnd > 0 && $odometerStart > 0 && $odometerEnd >= $odometerStart) {
        $tripKm = $odometerEnd - $odometerStart;
    }

    /*
     |--------------------------------------------------------------------------
     | Inside fuel: t_fuel_issues
     |--------------------------------------------------------------------------
     */
    $insideFuel = DB::table('t_fuel_issues')
        ->where('trip_id', $trip->id)
        ->whereRaw("LOWER(COALESCE(status, '')) IN ('approved', 'valid', 'settled')")
        ->selectRaw('
            COALESCE(SUM(quantity), 0) as total_qty,
            COALESCE(SUM(total_cost), 0) as total_amount
        ')
        ->first();

    $insideFuelQty    = $this->toFloat($insideFuel->total_qty ?? 0);
    $insideFuelAmount = $this->toFloat($insideFuel->total_amount ?? 0);

    /*
     |--------------------------------------------------------------------------
     | Closing fill qty: trip_return_full issue_type
     |--------------------------------------------------------------------------
     */
    $closingFillQty = DB::table('t_fuel_issues')
        ->where('trip_id', $trip->id)
        ->whereRaw("LOWER(COALESCE(status, '')) IN ('approved', 'valid', 'settled')")
        ->whereRaw("LOWER(COALESCE(issue_type, '')) = ?", ['trip_return_full'])
        ->sum('quantity');

    $closingFillQty = $this->toFloat($closingFillQty);

    /*
     |--------------------------------------------------------------------------
     | Outside fuel: trip_fuel_details
     |--------------------------------------------------------------------------
     */
    $outsideFuel = DB::table('trip_fuel_details')
        ->where('trip_id', $trip->id)
        ->whereNull('deleted_at')
        ->whereRaw("LOWER(COALESCE(status, '')) IN ('approved', 'valid', 'settled')")
        ->selectRaw('
            COALESCE(SUM(fuel_qty), 0) as total_qty,
            COALESCE(SUM(total_amount), 0) as total_amount
        ')
        ->first();

    $outsideFuelQty    = $this->toFloat($outsideFuel->total_qty ?? 0);
    $outsideFuelAmount = $this->toFloat($outsideFuel->total_amount ?? 0);

    /*
     |--------------------------------------------------------------------------
     | Final calculation
     |--------------------------------------------------------------------------
     */
    $totalFuelQty  = $insideFuelQty + $outsideFuelQty;
    $totalFuelCost = $insideFuelAmount + $outsideFuelAmount;

    $tankCapacity = $this->toFloat($trip->tank_capacity);

    $closingRemainingQty = 0;

    if ($tankCapacity > 0 && $closingFillQty > 0) {
        $closingRemainingQty = max($tankCapacity - $closingFillQty, 0);
    }

    $avgRate = $totalFuelQty > 0
        ? $totalFuelCost / $totalFuelQty
        : 0;

    $avgMileage = $totalFuelQty > 0
        ? $tripKm / $totalFuelQty
        : 0;

    $trip->update([
        'closing_fill_qty'       => round($closingFillQty, 2),
        'closing_remaining_qty'  => round($closingRemainingQty, 2),

        'trip_fuel_consumed_qty' => round($totalFuelQty, 2),
        'trip_fuel_avg_rate'     => round($avgRate, 4),
        'trip_fuel_total_cost'   => round($totalFuelCost, 2),

        'trip_km'                => round($tripKm, 2),
        'avg_mileage'            => round($avgMileage, 4),

        'fuel_calc_method'       => 'full_to_full',
    ]);
}

private function toFloat(mixed $value): float
{
    return is_numeric($value) ? (float) $value : 0;
}
    private function recalculateTripTotals(TTrip $trip): void
    {
        $sumSupplier = (float) DB::table('trip_supplier_bills')
            ->where('trip_id', $trip->id)
            ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved'])
            ->sum('amount');

        $sumCustomer = (float) DB::table('trip_customer_bills')
            ->where('trip_id', $trip->id)
            ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved'])
            ->sum('amount');

        $trip->update([
            'totalSupplierBill' => $sumSupplier,
            'totalCustomerBill' => $sumCustomer,
        ]);
    }

    private function loadTripForResponse(int $tripId): TTrip
    {
        return TTrip::query()
            ->with([
                'unit:id,name',
                'creator:id,name',
                'approver:id,name',
                'points.area:id,area_name_en',
                'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
                'supplierBills.accountLedgerName:id,name',
                'incomes',
                'expenses',
                'customerBills.accountLedgerName:id,name',
                'customerBillHeadTotals',
                'suspenseIssues.vehicle:id,tVehicleNo',
                'suspenseIssues.employee:id,employeeId,employeeName',
                'suspenseIssues.accountLedgerName:id,name',
                'suspenseIssues.bank:id,name,code,partyId,partyType,current_balance',
                'vehicleInfo:id,tVehicleNo,numberPlate',
                'driverInfo:id,employeeId,employeeName',
                'helperInfo:id,employeeId,employeeName',
                'customerInfo:id,tradeName,dealerCode,phone',
            ])
            ->withSum('incomes as sum_income_amount', 'income_amount')
            ->withSum([
                'expenses as sum_expense_amount' => function ($q) {
                    $q->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved']);
                },
            ], 'amount')
            ->withSum([
                'supplierBills as sum_supplier_amount' => function ($q) {
                    $q->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved']);
                },
            ], 'amount')
            ->withSum([
                'suspenseIssues as sum_advance_amount' => function ($q) {
                    $q->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved']);
                },
            ], 'advance_amount')
            ->withSum([
                'customerBills as sum_customer_bill_amount' => function ($q) {
                    $q->whereRaw("LOWER(COALESCE(status, '')) = ?", ['approved']);
                },
            ], 'amount')
            ->findOrFail($tripId);
    }

    private function validateTransition(string $oldStatus, string $newStatus): void
    {
        $allowedTransitions = [
            'draft'     => ['draft', 'booked', 'inTransit', 'cancelled', 'archived'],
            'booked'    => ['booked', 'inTransit', 'cancelled', 'archived'],
            'inTransit' => ['inTransit', 'delivered', 'cancelled', 'archived'],
            'delivered' => ['delivered'],
            'cancelled' => ['cancelled', 'archived'],
            'archived'  => ['archived'],
        ];

        if (!in_array($newStatus, $allowedTransitions[$oldStatus] ?? [], true)) {
            $this->businessError("Invalid status change: {$oldStatus} -> {$newStatus}");
        }
    }

    private function validateDateAndOdometer(
        TTrip $trip,
        string $newStatus,
        ?Carbon $startDateTime,
        ?Carbon $unloadDateTime,
        mixed $odoStart,
        mixed $odoEnd
    ): void {
        $effectiveStartDate = $startDateTime ?: $trip->startDateTime;
        $effectiveUnloadDate = $unloadDateTime ?: $trip->unloadDateTime;

        if ($effectiveStartDate && $effectiveUnloadDate) {
            $start = $effectiveStartDate instanceof Carbon
                ? $effectiveStartDate
                : $this->parseTripDate($effectiveStartDate);

            $end = $effectiveUnloadDate instanceof Carbon
                ? $effectiveUnloadDate
                : $this->parseTripDate($effectiveUnloadDate);

            if ($end->lt($start)) {
                $this->businessError('unloadDateTime cannot be earlier than startDateTime.');
            }
        }

        if ($odoStart !== null && $odoEnd !== null && (float) $odoEnd < (float) $odoStart) {
            $this->businessError('odometerEnd cannot be less than odometerStart.');
        }

        if ($newStatus === 'inTransit') {
            if (!$effectiveStartDate) {
                $this->businessError('startDateTime is required to set status inTransit.');
            }

            $effectiveOdoStart = $odoStart !== null ? $odoStart : $trip->odometerStart;

            if ($effectiveOdoStart === null) {
                $this->businessError('odometerStart is required to set status inTransit.');
            }
        }

        if ($newStatus === 'delivered') {
            if (!$effectiveUnloadDate) {
                $this->businessError('unloadDateTime is required to set status delivered.');
            }

            $effectiveOdoEnd = $odoEnd !== null ? $odoEnd : $trip->odometerEnd;

            if ($effectiveOdoEnd === null) {
                $this->businessError('odometerEnd is required to set status delivered.');
            }
        }
    }

    private function parseTripDate($value): Carbon
{
    $value = trim((string) $value);

    /*
    |--------------------------------------------------------------------------
    | Date only: 2026-06-01
    |--------------------------------------------------------------------------
    */
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
        return Carbon::createFromFormat('Y-m-d', $value)->startOfDay();
    }

    /*
    |--------------------------------------------------------------------------
    | Date only: 01/06/2026
    |--------------------------------------------------------------------------
    */
    if (preg_match('/^\d{2}\/\d{2}\/\d{4}$/', $value)) {
        return Carbon::createFromFormat('d/m/Y', $value)->startOfDay();
    }

    /*
    |--------------------------------------------------------------------------
    | ISO / datetime timezone safe
    |--------------------------------------------------------------------------
    | Example:
    | 2026-05-31T18:00:00.000Z
    | Asia/Dhaka timezone e  2026-06-01.
    */
    return Carbon::parse($value)
        ->timezone(config('app.timezone', 'Asia/Dhaka'))
        ->startOfDay();
}
    private function normalizeStatus(mixed $status): string
    {
        $status = trim((string) $status);

        return match (strtolower($status)) {
            'intransit', 'in_transit', 'in-transit' => 'inTransit',
            'cancel', 'canceled', 'cancelled' => 'cancelled',
            default => $status,
        };
    }

    private function businessError(string $message): void
    {
        throw ValidationException::withMessages([
            'status' => [$message],
        ]);
    }


    private function syncVehicleTotals(int $vehicleId): void
{
    /*
    |--------------------------------------------------------------------------
    | Delivered trip ids for this vehicle
    |--------------------------------------------------------------------------
    */
    $deliveredTripIds = DB::table('t_trips')
        ->where('vehicleId', $vehicleId)
        ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['delivered'])
        ->whereNull('deleted_at')
        ->pluck('id');

    /*
    |--------------------------------------------------------------------------
    | totalKm = delivered trips trip_km sum
    |--------------------------------------------------------------------------
    */
    $totalKm = (float) DB::table('t_trips')
        ->whereIn('id', $deliveredTripIds)
        ->whereNull('deleted_at')
        ->sum('trip_km');

    /*
    |--------------------------------------------------------------------------
    | Inside fuel = t_fuel_issues quantity
    |--------------------------------------------------------------------------
    */
    $insideFuel = (float) DB::table('t_fuel_issues')
        ->whereIn('trip_id', $deliveredTripIds)
        ->where('vehicle_id', $vehicleId)
        ->whereRaw("LOWER(COALESCE(status, '')) IN ('approved', 'valid', 'settled', 'active')")
        ->sum('quantity');

    /*
    |--------------------------------------------------------------------------
    | Outside fuel = trip_fuel_details fuel_qty
    |--------------------------------------------------------------------------
    */
    $outsideFuel = (float) DB::table('trip_fuel_details')
        ->whereIn('trip_id', $deliveredTripIds)
        ->where('vehicle_id', $vehicleId)
        ->whereNull('deleted_at')
        ->whereRaw("LOWER(COALESCE(status, '')) IN ('approved', 'valid', 'settled', 'active')")
        ->sum('fuel_qty');

    $totalFuel = $insideFuel + $outsideFuel;

    /*
    |--------------------------------------------------------------------------
    | totalExp = maintenance cost
    |--------------------------------------------------------------------------
    */

    $maintenancePartsSub = DB::table('t_vehicle_maintenance_parts')
    ->selectRaw('maintenance_job_id, COALESCE(SUM(total_price), 0) as parts_total')
    ->whereNull('deleted_at')
    ->groupBy('maintenance_job_id');

    $totalExpRow = DB::table('t_vehicle_maintenance_jobs as j')
        ->leftJoinSub($maintenancePartsSub, 'p', function ($join) {
            $join->on('p.maintenance_job_id', '=', 'j.id');
        })
        ->where('j.vehicle_id', $vehicleId)
        ->whereNull('j.deleted_at')
        // ->whereRaw("LOWER(COALESCE(j.status, '')) IN ('completed', 'approved', 'valid')")
        ->whereRaw("LOWER(COALESCE(j.status, '')) = ?", ['completed'])
        ->selectRaw("
            COALESCE(
                SUM(
                    CASE
                        WHEN COALESCE(j.grand_total, 0) > 0
                            THEN COALESCE(j.grand_total, 0)
                        ELSE COALESCE(p.parts_total, 0)
                    END
                ),
                0
            ) as total_exp
        ")
        ->first();

    $totalExp = (float) ($totalExpRow->total_exp ?? 0);

    /*
    |--------------------------------------------------------------------------
    | Update t_vehicles
    |--------------------------------------------------------------------------
    */
    DB::table('t_vehicles')
        ->where('id', $vehicleId)
        ->update([
            'totalKm'    => round($totalKm, 2),
            'totalFuel'  => round($totalFuel, 2),
            'totalExp'   => round($totalExp, 2),
            'updated_at' => now(),
        ]);
}
}