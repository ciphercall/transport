<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TripSuspenseIssueResource;
use App\Models\TripSuspenseIssue;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;
use App\Models\TTrip;
use App\Services\Transport\TripSuspenseIssueStatusService;
use Illuminate\Validation\ValidationException;
use App\Models\AccountLedgerName;
use App\Models\TripSuspenseSettlement;


class TripSuspenseIssueController extends Controller
{
    // 📄 Index

    public function index(Request $r)
    {
        $start_date = $r->start_date ?? now()->subYear()->format('Y-m-d');
        $end_date = $r->end_date ?? now()->format('Y-m-d');

    /*
    |--------------------------------------------------------------------------
    | Multi ID Helper
    |--------------------------------------------------------------------------
    */
        $makeIds = function ($value) {
            if ($value === null || $value === '' || strtolower((string) $value) === 'all') {
                return [];
            }

            $ids = is_array($value)
                ? $value
                : explode(',', $value);

            return collect($ids)
                ->map(fn ($id) => trim((string) $id))
                ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
                ->unique()
                ->values()
                ->all();
        };

        $q = TripSuspenseIssue::query();

        if ($r->trip_id)     $q->where('trip_id', $r->trip_id);
        if ($r->filled('vehicle_id')) {
            $vehicleIds = $makeIds($r->vehicle_id);

            if (!empty($vehicleIds)) {
                $q->whereIn('vehicle_id', $vehicleIds);
            }
        }
       if ($r->paymentHead_id)  $q->where('paymentHead_id', $r->paymentHead_id);

        if ($r->filled('driverId')) {
            $driverIds = is_array($r->driverId)
                ? $r->driverId
                : explode(',', $r->driverId);

            $driverIds = array_filter(array_map('trim', $driverIds));

            if (!empty($driverIds)) {
                $q->whereIn('driver_id', $driverIds);
            }
        }

        if ($start_date && $end_date) {
            $q->whereBetween('issue_date', [$start_date, $end_date]);
        }

         /*
        |--------------------------------------------------------------------------
        | Status Count - all filtered data wise, without status filter
        |--------------------------------------------------------------------------
        */
        $statusCounts = (clone $q)
        ->select('status')
        ->selectRaw('COUNT(*) as total')
        ->groupBy('status')
        ->pluck('total', 'status')
        ->map(fn ($total) => (int) $total)
        ->toArray();

        $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;

        // Total Advance Amount

        $totalAdvanceAmount = (clone $q)
        ->selectRaw('COALESCE(SUM(advance_amount), 0) as total_advance_amount')
        ->value('total_advance_amount');

        if ($r->status) $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $points = $q->latest('id')->paginate($limit);

        return TripSuspenseIssueResource::collection($points)->additional([
            'meta' => [
                'total'         => $points->total(),
                'current_page'  => $points->currentPage(),
                'last_page'     => $points->lastPage(),
                'per_page'      => $points->perPage(),
                'totalStatus'  => $totalStatus,
                'totalAdvanceAmount' => (float) ($totalAdvanceAmount ?? 0),

            ],
        ]);
    }

    // ➕ Store

    public function store00(Request $r)
{
    DB::beginTransaction();
    try {
        $r->validate([
            'trip_id'         => 'required|integer',
            'driver_id'       => 'required|exists:sales_employees_flat,employeeId',
            'vehicle_id'      => 'required|integer',
            'issue_date'      => 'required|date',
            'advance_amount'  => 'required|numeric|min:0',
            'payment_method'  => 'nullable|string|max:50',
            'account_head'    => 'nullable|integer',
            'purpose'         => 'nullable|string|max:255',
            'paymentHead_id'  => 'nullable|integer',
        ]);

        // trip  driverId find out
        $trip = TTrip::select('id', 'driverId', 'vehicleId')->find($r->trip_id);

        if (!$trip) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        // optional safety check: request driver and trip driver same
        if ((int)$trip->driverId !== (int)$r->driver_id) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Selected driver does not match trip driver.'
            ], 422);
        }

        //  account_ledger_name to partyId = trip.driverId match ledger
        $driverLedger = AccountLedgerName::where('partyId', $trip->driverId)->first();

        if (!$driverLedger) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'This trip driver ledger was not found in account_ledger_name.'
            ], 422);
        }

        // account_head auto set
        $r->merge([
            'cr_by'        => auth()->user()->id,
            'account_head' => $driverLedger->id,
        ]);

        $data = TripSuspenseIssue::create($r->all());

        $totalSuspense = TripSuspenseIssue::where('trip_id', $data->trip_id)
            ->where('driver_id', $data->driver_id)
            ->where('vehicle_id', $data->vehicle_id)
            ->sum('advance_amount');

        TTrip::where('id', $data->trip_id)
            ->where('driverId', $data->driver_id)
            ->where('vehicleId', $data->vehicle_id)
            ->update([
                'tripSuspensAmount' => $totalSuspense
            ]);

        DB::commit();
        return response()->json([
            'message' => 'Suspense issue created successfully',
            'data'    => new TripSuspenseIssueResource($data->load([
                'trip',
                'employee',
                'vehicle',
                'accountLedgerName',
                'bank',
                'createdBy',
                'approvedBy',
            ]))
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function store(Request $r)
{
    DB::beginTransaction();
    try {
        $r->validate([
            'trip_id'         => 'required|integer',
            'driver_id'       => 'required|exists:sales_employees_flat,employeeId',
            'vehicle_id'      => 'required|integer',
            'issue_date'      => 'required|date',
            'advance_amount'  => 'required|numeric|min:0',
            'payment_method'  => 'nullable|string|max:50',
            'account_head'    => 'nullable|integer',
            'purpose'         => 'nullable|string|max:255',
            'paymentHead_id'  => 'nullable|integer',
        ]);

        // trip driverId find out
        $trip = TTrip::select('id', 'driverId', 'vehicleId')->find($r->trip_id);

        if (!$trip) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        // optional safety check: request driver and trip driver same
        if ((int) $trip->driverId !== (int) $r->driver_id) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Selected driver does not match trip driver.'
            ], 422);
        }

        // optional safety check: request vehicle and trip vehicle same
        if ((int) $trip->vehicleId !== (int) $r->vehicle_id) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Selected vehicle does not match trip vehicle.'
            ], 422);
        }

        // account_ledger_name to partyId = trip.driverId match ledger
        $driverLedger = AccountLedgerName::where('partyId', $trip->driverId)
            ->where('partyType', 'E')
            ->first();

        if (!$driverLedger) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'This trip driver ledger was not found in account_ledger_name.'
            ], 422);
        }

        // account_head auto set + new settlement columns default set
        $r->merge([
            'cr_by'            => auth()->id(),
            'account_head'     => $driverLedger->id,
            'settled_amount'   => 0,
            'remaining_amount' => $r->advance_amount,
            'settled_at'       => null,
        ]);

        $data = TripSuspenseIssue::create($r->all());

        $totalSuspense = TripSuspenseIssue::where('trip_id', $data->trip_id)
            ->where('driver_id', $data->driver_id)
            ->where('vehicle_id', $data->vehicle_id)
            ->sum('advance_amount');

        TTrip::where('id', $data->trip_id)
            ->where('driverId', $data->driver_id)
            ->where('vehicleId', $data->vehicle_id)
            ->update([
                'tripSuspensAmount' => $totalSuspense
            ]);

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Suspense issue created successfully',
            'data'    => new TripSuspenseIssueResource($data->load([
                'trip',
                'employee',
                'vehicle',
                'accountLedgerName',
                'bank',
                'createdBy',
                'approvedBy',
            ]))
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

    // 🔍 Show
    public function show($id)
    {
        $data = TripSuspenseIssue::with('vehicle:id,tVehicleNo')->findOrFail($id);
        return new TripSuspenseIssueResource($data);
    }

    // ✏️ Update


    public function update00(Request $r, $id)
{
    DB::beginTransaction();
    try {
        $data = TripSuspenseIssue::findOrFail($id);

        // old combination save
        $oldTripId    = $data->trip_id;
        $oldDriverId  = $data->driver_id;
        $oldVehicleId = $data->vehicle_id;

        $r->validate([
            'trip_id'         => 'required|integer',
            'driver_id'       => 'required|integer',
            // 'driver_id'       => 'required|exists:sales_employees_flat,employeeId',
            'vehicle_id'      => 'required|integer',
            'issue_date'      => 'required|date',
            'advance_amount'  => 'required|numeric|min:0',
            'payment_method'  => 'nullable|string|max:50',
            'account_head'    => 'nullable|integer',
            'purpose'         => 'nullable|string|max:255',
            'paymentHead_id'  => 'nullable|integer',
        ]);

        $r->merge([
            'app_by' => auth()->user()->id,
        ]);

        $data->update($r->all());

        // new combination total update
        $newTotalSuspense = TripSuspenseIssue::where('trip_id', $data->trip_id)
            ->where('driver_id', $data->driver_id)
            ->where('vehicle_id', $data->vehicle_id)
            ->sum('advance_amount');

        TTrip::where('id', $data->trip_id)
            ->where('driverId', $data->driver_id)
            ->where('vehicleId', $data->vehicle_id)
            ->update([
                'tripSuspensAmount' => $newTotalSuspense
            ]);

        // if trip/driver/vehicle change - old combination- recalculate
        if (
            $oldTripId != $data->trip_id ||
            $oldDriverId != $data->driver_id ||
            $oldVehicleId != $data->vehicle_id
        ) {
            $oldTotalSuspense = TripSuspenseIssue::where('trip_id', $oldTripId)
                ->where('driver_id', $oldDriverId)
                ->where('vehicle_id', $oldVehicleId)
                ->sum('advance_amount');

            TTrip::where('id', $oldTripId)
                ->where('driverId', $oldDriverId)
                ->where('vehicleId', $oldVehicleId)
                ->update([
                    'tripSuspensAmount' => $oldTotalSuspense
                ]);
        }

        DB::commit();

        return response()->json([
            'message' => 'Suspense issue updated successfully',
            'data'    => new TripSuspenseIssueResource($data->load([
                'trip',
                'employee',
                'vehicle',
                'accountLedgerName',
                'bank',
                'createdBy',
                'approvedBy',
            ]))
        ], 200);
    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}


public function update(Request $r, $id)
{
    DB::beginTransaction();
    try {
        $data = TripSuspenseIssue::findOrFail($id);

        // old combination save
        $oldTripId    = $data->trip_id;
        $oldDriverId  = $data->driver_id;
        $oldVehicleId = $data->vehicle_id;

        $r->validate([
            'trip_id'         => 'required|integer',
            'driver_id'       => 'required|integer',
            // 'driver_id'    => 'required|exists:sales_employees_flat,employeeId',
            'vehicle_id'      => 'required|integer',
            'issue_date'      => 'required|date',
            'advance_amount'  => 'required|numeric|min:0',
            'payment_method'  => 'nullable|string|max:50',
            'account_head'    => 'nullable|integer',
            'purpose'         => 'nullable|string|max:255',
            'paymentHead_id'  => 'nullable|integer',
        ]);

        // old settled amount keep
        $settledAmount = (float) ($data->settled_amount ?? 0);
        $advanceAmount = (float) $r->advance_amount;
        $remainingAmount = $advanceAmount - $settledAmount;

        if ($remainingAmount < 0) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Advance amount cannot be less than settled amount.'
            ], 422);
        }

        $r->merge([
            'app_by'           => auth()->id(),
            'settled_amount'   => $settledAmount,
            'remaining_amount' => $remainingAmount,
            'settled_at'       => $settledAmount > 0 ? ($data->settled_at ?? now()) : null,
        ]);

        $data->update($r->all());

        // new combination total update
        $newTotalSuspense = TripSuspenseIssue::where('trip_id', $data->trip_id)
            ->where('driver_id', $data->driver_id)
            ->where('vehicle_id', $data->vehicle_id)
            ->sum('advance_amount');

        TTrip::where('id', $data->trip_id)
            ->where('driverId', $data->driver_id)
            ->where('vehicleId', $data->vehicle_id)
            ->update([
                'tripSuspensAmount' => $newTotalSuspense
            ]);

        // if trip/driver/vehicle change - old combination recalculate
        if (
            $oldTripId != $data->trip_id ||
            $oldDriverId != $data->driver_id ||
            $oldVehicleId != $data->vehicle_id
        ) {
            $oldTotalSuspense = TripSuspenseIssue::where('trip_id', $oldTripId)
                ->where('driver_id', $oldDriverId)
                ->where('vehicle_id', $oldVehicleId)
                ->sum('advance_amount');

            TTrip::where('id', $oldTripId)
                ->where('driverId', $oldDriverId)
                ->where('vehicleId', $oldVehicleId)
                ->update([
                    'tripSuspensAmount' => $oldTotalSuspense
                ]);
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Suspense issue updated successfully',
            'data'    => new TripSuspenseIssueResource($data->load([
                'trip',
                'employee',
                'vehicle',
                'accountLedgerName',
                'bank',
                'createdBy',
                'approvedBy',
            ]))
        ], 200);
    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

    // ⚡ Status Update
    public function updateStatusOld(Request $r, $id)
    {
        $data = TripSuspenseIssue::findOrFail($id);
        $data->status = $r->status ?? 'approved';
        // $data->app_by = $r->app_by ?? null;
        $data->app_by = auth()->user()->id;

        $data->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TripSuspenseIssueResource($data)
        ]);
    }

    public function updateStatusOldMain(Request $r, $id)
    {
        DB::beginTransaction();

        try {
            $r->validate([
                'status'         => 'required|string|in:pending,approved,declined',
                'advance_amount' => 'required|numeric|min:0',
                'payment_method' => 'nullable|string|max:50',
                'paymentHead_id' => 'nullable|integer',
            ]);

            $data = TripSuspenseIssue::findOrFail($id);

            $oldStatus = strtolower(trim((string) $data->status));
            $newStatus = strtolower(trim((string) $r->status));

            // status transition rule
            if ($oldStatus === 'approved' && $newStatus !== 'approved') {
                return response()->json([
                    'success' => false,
                    'message' => 'Approved record status cannot be changed.'
                ], 422);
            }

            if ($oldStatus === 'declined' && $newStatus === 'approved') {
                return response()->json([
                    'success' => false,
                    'message' => 'Declined record cannot be approved.'
                ], 422);
            }

            $data->advance_amount = $r->advance_amount;
            $data->payment_method = $r->payment_method;
            $data->paymentHead_id = $r->paymentHead_id;
            $data->status         = $newStatus;
            $data->app_by         = auth()->user()->id;
            $data->save();

            // only approved total update to trip
            $approvedTotal = TripSuspenseIssue::where('trip_id', $data->trip_id)
                ->where('driver_id', $data->driver_id)
                ->where('vehicle_id', $data->vehicle_id)
                ->whereRaw('LOWER(TRIM(status)) = ?', ['approved'])
                ->sum('advance_amount');

            TTrip::where('id', $data->trip_id)
                ->where('driverId', $data->driver_id)
                ->where('vehicleId', $data->vehicle_id)
                ->update([
                    'tripSuspensAmount' => $approvedTotal
                ]);

            DB::commit();

            $data->load([
                'trip',
                'employee',
                'vehicle',
                'accountLedgerName',
                'bank',
                'createdBy',
                'approvedBy',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Status updated successfully',
                'data'    => new TripSuspenseIssueResource($data),
                'extra'   => [
                    'tripSuspensAmount' => $approvedTotal
                ]
            ], 200);

        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Status update failed', 500);
        }
    }

    public function updateStatus(Request $r, $id, TripSuspenseIssueStatusService $service)
    {
        try {
            $validated = $r->validate([
                'status'         => 'required|string|in:pending,approved,declined',
                'advance_amount' => 'required|numeric|min:0',
                'payment_method' => 'nullable|string|max:50',
                'paymentHead_id' => 'nullable|integer',
                'account_head'   => 'nullable|integer',
            ]);

            $result = $service->updateStatus((int) $id, $validated);

            return response()->json([
                'success' => true,
                'message' => 'Status updated successfully',
                'data'    => new \App\Http\Resources\Transport\TripSuspenseIssueResource($result['data']),
                'extra'   => [
                    'tripSuspensAmount' => $result['tripSuspensAmount']
                ]
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors'  => $e->errors(),
            ], 422);

        } catch (\Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Status update failed', 500);
        }
    }


public function getSuspenseAmount(Request $r)
{
    $r->validate([
        'trip_id' => 'required|integer',
        'driver_id' => 'required|integer',
        'vehicle_id' => 'required|integer',
        'paymentHead_id' => 'required|integer',
    ]);

    $data = TripSuspenseIssue::where('trip_id', $r->trip_id)
        ->where('driver_id', $r->driver_id)
        ->where('vehicle_id', $r->vehicle_id)
        ->latest('id')
        ->first();

    if (!$data) {
        return response()->json([
            'message' => 'No suspense amount found',
            'amount' => 0
        ], 404);
    }

    return response()->json([
        'message' => 'Suspense amount fetched successfully',
        'data' => [
            'trip_id' => $data->trip_id,
            'driver_id' => $data->driver_id,
            'vehicle_id' => $data->vehicle_id,
            'paymentHead_id' => $r->paymentHead_id,
            'amount' => $data->advance_amount,
        ]
    ]);
}



    // ❌ Delete
    public function destroy00($id)
    {
        TripSuspenseIssue::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }


    public function destroy($id)
{
    DB::beginTransaction();
    try {
        $data = TripSuspenseIssue::findOrFail($id);

        $tripId    = $data->trip_id;
        $driverId  = $data->driver_id;
        $vehicleId = $data->vehicle_id;

        $data->delete();

        $totalSuspense = TripSuspenseIssue::where('trip_id', $tripId)
            ->where('driver_id', $driverId)
            ->where('vehicle_id', $vehicleId)
            ->sum('advance_amount');

        TTrip::where('id', $tripId)
            ->where('driverId', $driverId)
            ->where('vehicleId', $vehicleId)
            ->update([
                'tripSuspensAmount' => $totalSuspense
            ]);

        DB::commit();

        return response()->json([
            'message' => 'Suspense issue deleted successfully'
        ], 200);
    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

    //

public function approvedTrips000()
{
    $data = TripSuspenseIssue::with([
            'trip.driverInfo:id,employeeId,employeeName',
            'trip.vehicleInfo:id,tVehicleNo,numberPlate',
        ])
        ->where('status', 'approved')
        ->get()
        ->map(function ($tsi) {
            $trip = $tsi->trip;

            if (!$trip) {
                return null;
            }

            $tripCode = $trip->trip_code;
            $tripTitle = $trip->tripTitle ?? '';
            $driverName = $trip->driverInfo->employeeName ?? 'No Driver';
            $vehicleName = $trip->vehicleInfo->tVehicleNo
                ?? $trip->vehicleInfo->numberPlate
                ?? 'No Vehicle';

            return [
                'label' => "{$tripCode} | {$tripTitle} | {$vehicleName} | {$driverName}",
                'value' => $trip->id,
            ];
        })
        ->filter()
        ->unique('value')
        ->sortByDesc('value')
        ->values();

    return response()->json($data);
}


//
public function approvedTrips()
{
    $data = TripSuspenseIssue::with([
            'trip.driverInfo:id,employeeId,employeeName',
            'trip.vehicleInfo:id,tVehicleNo,numberPlate',
            'trip.latestSuspenseSettlement' => function ($q) {
                $q->select([
                    'trip_suspense_settlements.id',
                    'trip_suspense_settlements.trip_id',
                    'trip_suspense_settlements.status',
                    'trip_suspense_settlements.created_at',
                ]);
            },
        ])
        ->where('status', 'approved')
        ->get()
        ->filter(function ($tsi) {
            $trip = $tsi->trip;

            if (!$trip) {
                return false;
            }

            $settlementStatus = strtolower(trim((string) optional($trip->latestSuspenseSettlement)->status));

            return $settlementStatus !== 'settled';
        })
        ->map(function ($tsi) {
            $trip = $tsi->trip;

            $tripCode = $trip->trip_code ?? ('TP-' . str_pad($trip->id, 4, '0', STR_PAD_LEFT));
            $tripTitle = $trip->tripTitle ?? '';
            $driverName = $trip->driverInfo->employeeName ?? 'No Driver';
            $vehicleName = $trip->vehicleInfo->tVehicleNo
                ?? $trip->vehicleInfo->numberPlate
                ?? 'No Vehicle';

            $latestSettlement = $trip->latestSuspenseSettlement;

            $settlementStatus = strtolower(trim((string) ($latestSettlement->status ?? '')));
            $settlementId = $latestSettlement->id ?? null;

            $canCreate = !in_array($settlementStatus, ['pending', 'approved']);

            $statusText = match ($settlementStatus) {
                'pending'  => 'Settlement: Pending',
                'approved' => 'Settlement: Approved',
                'declined' => 'Settlement: Declined (Re-create Allowed)',
                default    => 'Settlement: Not Created',
            };
            return [
                'label' => "{$tripCode} | {$tripTitle} | {$vehicleName} | {$driverName} | {$statusText}",
                'value' => $trip->id,
                'tripId' => $trip->id,
                'settlementId' => $settlementId,
                'settlementStatus' => $latestSettlement->status ?? null,
                'settlementCreatedAt' => $latestSettlement?->created_at
                    ? $latestSettlement->created_at->format('Y-m-d')
                    : null,
                'canCreate' => $canCreate,
                'isAlreadyCreated' => !is_null($latestSettlement),
            ];
        })
        ->unique('value')
        ->sortByDesc('value')
        ->values();

    return response()->json($data);
}

public function approvedDrivers()
{
    $data = TripSuspenseIssue::with('employee')
        ->where('status', 'approved')
        ->get()
        ->map(fn($tsi) => [
            'label' => optional($tsi->employee)->employeeName ?? null,
            'value' => optional($tsi->employee)->employeeId ?? null,
        ])
        ->filter(fn($item) => !empty($item['value']))
        ->unique('value')
        ->sortByDesc('value')
        ->values();

    return response()->json($data);
}

public function approvedVehicles()
{
    $data = TripSuspenseIssue::with('vehicle')
        ->where('status', 'approved')
        ->get()
        ->map(fn($tsi) => [
            'label' => $tsi->vehicle->tVehicleNo ?? null,
            'value' => $tsi->vehicle->id ?? null
        ])
        ->unique('value')
        ->sortByDesc('value')
        ->values();

    return response()->json($data);
}


public function search(Request $r): JsonResponse
{
    $query = TripSuspenseIssue::with(['trip', 'employee', 'vehicle'])
        ->where('status', 'approved');

    // 🔹 Optional filters
    if ($r->filled('trip_id')) {
        $query->where('trip_id', $r->trip_id);
    }

    if ($r->filled('driver_id')) {
        $query->where('driver_id', $r->driver_id);
    }

    if ($r->filled('vehicle_id')) {
        $query->where('vehicle_id', $r->vehicle_id);
    }

    // 🔹 Fetch results
    $data = $query->orderBy('issue_date', 'desc')->get();

    // 🔹 Return JSON response
    return response()->json([
        'status' => 'success',
        'data'   => $data,
    ]);
}





public function getDriverBankHead00(Request $r)
{
    $r->validate([
        'payment_method' => 'required|string',
        'driver_id'      => 'nullable|integer',
        'company_id'     => 'nullable|integer',
    ]);

    $paymentMethod = strtolower(trim((string) $r->payment_method));
    $paymentMethod = str_replace(['_', '-'], ' ', $paymentMethod);
    $paymentMethod = preg_replace('/\s+/', ' ', $paymentMethod);

    /*
    |--------------------------------------------------------------------------
    | 1) Driver Suspense
    |--------------------------------------------------------------------------
    | account_ledger_name."partyType" = 'E'
    | account_ledger_name."partyId"   = driver_id
    */
    if ($paymentMethod === 'driver suspense') {
        if (empty($r->driver_id)) {
            return response()->json([
                'success' => false,
                'message' => 'Driver id is required for driver suspense.',
                'data' => [],
                'auto_select' => false,
                'selected_value' => null,
            ], 422);
        }

        $driverLedger = DB::table('account_ledger_name as al')
            ->when($r->company_id, function ($q) use ($r) {
                $q->where('al.company_id', $r->company_id);
            })
            ->whereRaw('al."partyType" = ?', ['E'])
            ->whereRaw('al."partyId" = ?', [$r->driver_id])
            ->selectRaw('
                al.id,
                al.name,
                al.code,
                al."partyType" as "partyType",
                al."partyId" as "partyId",
                al.company_id as "companyId"
            ')
            ->first();

        if (!$driverLedger) {
            return response()->json([
                'success' => false,
                'message' => 'No driver suspense ledger found for this driver.',
                'data' => [],
                'auto_select' => false,
                'selected_value' => null,
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Driver suspense head fetched successfully.',
            'mode' => 'driver_suspense',
            'auto_select' => true,
            'selected_value' => $driverLedger->id,
            'data' => [
                [
                    'id'        => $driverLedger->id,
                    'value'     => $driverLedger->id,
                    'label'     => $driverLedger->name,
                    'name'      => $driverLedger->name,
                    'code'      => $driverLedger->code,
                    'partyType' => $driverLedger->partyType,
                    'partyId'   => $driverLedger->partyId,
                    'companyId' => $driverLedger->companyId,
                    'source'    => 'driver_ledger',
                ]
            ]
        ], 200);
    }

    /*
    |--------------------------------------------------------------------------
    | 2) Cash / Mobile Banking / Online Banking
    |--------------------------------------------------------------------------
    | account_ledger_name."partyType" = 'B'
    | account_ledger_name."partyId"   = bank_lists.id
    */
    $allowedMethods = [
        'cash'           => 'cash',
        'mobile banking' => 'mobile banking',
        'online banking' => 'online banking',
    ];

    if (!isset($allowedMethods[$paymentMethod])) {
        return response()->json([
            'success' => false,
            'message' => 'Invalid payment method.',
            'data' => [],
            'auto_select' => false,
            'selected_value' => null,
        ], 422);
    }

    $bankAccountType = $allowedMethods[$paymentMethod];

    $approveBankList = DB::table('bank_lists as b')
        ->join('account_ledger_name as al', function ($join) {
            $join->on(DB::raw('al."partyId"'), '=', DB::raw('b.id'))
                 ->whereRaw('al."partyType" = ?', ['B']);
        })
        ->leftJoin('companies as c', 'c.id', '=', 'b.companyId')
        ->when($r->company_id, function ($q) use ($r) {
            $q->where('b.companyId', $r->company_id);
        })
        ->where('b.status', 'active')
        ->whereRaw('LOWER(TRIM(COALESCE(b."bankaAccountType", \'\'))) = ?', [$bankAccountType])
        ->selectRaw('
            b.id as bank_id,
            b."bankName" as "bankName",
            b."shortName" as "shortName",
            b."bankaAccountType" as "bankaAccountType",
            b."companyId" as "companyId",
            al.id as ledger_id,
            al.name as ledger_name,
            al.code as ledger_code,
            c.id as company_id,
            c."nameEn" as company_name
        ')
        ->orderByRaw('b."bankName" asc')
        ->get();

    $approveBankList = $approveBankList->map(function ($row) {
        return [
            'id'               => $row->bank_id,
            'value'            => $row->bank_id,
            'label'            => ($row->bankName ?? '') . (!empty($row->shortName) ? ' - ' . $row->shortName : ''),
            'bankName'         => $row->bankName,
            'shortName'        => $row->shortName,
            'bankaAccountType' => $row->bankaAccountType,
            'ledger_id'        => $row->ledger_id,
            'ledger_name'      => $row->ledger_name,
            'ledger_code'      => $row->ledger_code,
            'company' => [
                'id'     => $row->company_id,
                'nameEn' => $row->company_name,
            ],
            'source' => 'bank',
        ];
    })->values();

    return response()->json([
        'success' => true,
        'message' => 'Payment heads fetched successfully.',
        'mode' => 'bank',
        'auto_select' => false,
        'selected_value' => null,
        'data' => $approveBankList,
    ], 200);
}





public function getDriverBankHeadOld00(Request $r)
{
    $r->validate([
        'payment_method' => 'required|string',
        'driver_id'      => 'nullable|integer',
        'company_id'     => 'nullable|integer',
    ]);

    $paymentMethod = strtolower(trim((string) $r->payment_method));
    $paymentMethod = str_replace(['_', '-'], ' ', $paymentMethod);
    $paymentMethod = preg_replace('/\s+/', ' ', $paymentMethod);

    // =========================
    // Driver Suspense
    // =========================
    if ($paymentMethod === 'driver suspense') {
        if (empty($r->driver_id)) {
            return response()->json([
                'success' => false,
                'message' => 'Driver id is required.',
                'data' => [],
                'auto_select' => false,
                'selected_value' => null,
            ], 422);
        }

        $driverLedger = DB::table('account_ledger_name as al')
            ->when($r->company_id, function ($q) use ($r) {
                $q->where('al.company_id', $r->company_id);
            })
            ->whereRaw('al."partyType" = ?', ['E'])
            ->whereRaw('al."partyId" = ?', [$r->driver_id])
            ->selectRaw('
                al.id,
                al.name,
                al.code,
                al."partyType" as "partyType",
                al."partyId" as "partyId",
                al.company_id as "companyId"
            ')
            ->first();

        if (!$driverLedger) {
            return response()->json([
                'success' => false,
                'message' => 'No driver ledger found.',
                'data' => [],
                'auto_select' => false,
                'selected_value' => null,
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Driver suspense head fetched successfully.',
            'mode' => 'driver_suspense',
            'auto_select' => true,
            'selected_value' => $driverLedger->id,
            'data' => [[
                'id'        => $driverLedger->id,
                'value'     => $driverLedger->id,
                'label'     => $driverLedger->name,
                'name'      => $driverLedger->name,
                'code'      => $driverLedger->code,
                'partyType' => $driverLedger->partyType,
                'partyId'   => $driverLedger->partyId,
                'companyId' => $driverLedger->companyId,
                'source'    => 'driver_ledger',
            ]]
        ], 200);
    }

    // =========================
    // Cash / Mobile Banking / Online Banking
    // =========================
    if (!in_array($paymentMethod, ['cash', 'mobile banking', 'online banking'], true)) {
        return response()->json([
            'success' => false,
            'message' => 'Invalid payment method.',
            'data' => [],
            'auto_select' => false,
            'selected_value' => null,
        ], 422);
    }

    // 3টার জন্য same query
    $data = DB::table('bank_lists as b')
        ->join('account_ledger_name as al', function ($join) {
            $join->on(DB::raw('al."partyId"'), '=', DB::raw('b.id'))
                 ->whereRaw('al."partyType" = ?', ['B']);
        })
        ->leftJoin('companies as c', 'c.id', '=', 'b.companyId')
        ->when($r->company_id, function ($q) use ($r) {
            $q->where('b.companyId', $r->company_id);
        })
        ->where('b.status', 'active')
        ->selectRaw('
            b.id as bank_id,
            b."bankName" as "bankName",
            b."shortName" as "shortName",
            b."bankaAccountType" as "bankaAccountType",
            al.id as ledger_id,
            al.name as ledger_name,
            al.code as ledger_code,
            c.id as company_id,
            c."nameEn" as company_name
        ')
        ->orderByRaw('b."bankName" asc')
        ->get()
        ->map(function ($row) {
            return [
                'id'               => $row->bank_id,
                'value'            => $row->bank_id,
                'label'            => ($row->bankName ?? '') . (!empty($row->shortName) ? ' - ' . $row->shortName : ''),
                'bankName'         => $row->bankName,
                'shortName'        => $row->shortName,
                'bankaAccountType' => $row->bankaAccountType,
                'ledger_id'        => $row->ledger_id,
                'ledger_name'      => $row->ledger_name,
                'ledger_code'      => $row->ledger_code,
                'company' => [
                    'id'     => $row->company_id,
                    'nameEn' => $row->company_name,
                ],
                'source' => 'bank',
            ];
        })
        ->values();

    return response()->json([
        'success' => true,
        'message' => 'Payment heads fetched successfully.',
        'mode' => 'bank',
        'auto_select' => false,
        'selected_value' => null,
        'data' => $data,
    ], 200);
}



public function getDriverBankHead(Request $r)
{
    $r->validate([
        'payment_method' => 'required|string',
        'driver_id'      => 'nullable|integer',
        'company_id'     => 'nullable|integer',
    ]);

    $paymentMethod = strtolower(trim((string) $r->payment_method));
    $paymentMethod = str_replace(['_', '-'], ' ', $paymentMethod);
    $paymentMethod = preg_replace('/\s+/', ' ', $paymentMethod);

    // =========================
    // 1) Driver Suspense
    // =========================
    if ($paymentMethod === 'driver suspense') {
        if (empty($r->driver_id)) {
            return response()->json([
                'success' => false,
                'message' => 'Driver id is required.',
                'data' => [],
                'auto_select' => false,
                'selected_value' => null,
            ], 422);
        }

        $driverLedger = DB::table('account_ledger_name as al')
            ->when($r->company_id, function ($q) use ($r) {
                $q->where('al.company_id', $r->company_id);
            })
            ->whereRaw('al."partyType" = ?', ['E'])
            ->whereRaw('al."partyId" = ?', [$r->driver_id])
            ->selectRaw('
                al.id,
                al.name,
                al.code,
                al."partyType" as "partyType",
                al."partyId" as "partyId",
                al.company_id as "companyId"
            ')
            ->first();

        if (!$driverLedger) {
            return response()->json([
                'success' => false,
                'message' => 'No driver ledger found.',
                'data' => [],
                'auto_select' => false,
                'selected_value' => null,
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Driver suspense head fetched successfully.',
            'mode' => 'driver_suspense',
            'auto_select' => true,
            'selected_value' => $driverLedger->id,
            'data' => [[
                'id'        => $driverLedger->id,
                'value'     => $driverLedger->id,
                'label'     => $driverLedger->name,
                'name'      => $driverLedger->name,
                'code'      => $driverLedger->code,
                'partyType' => $driverLedger->partyType,
                'partyId'   => $driverLedger->partyId,
                'companyId' => $driverLedger->companyId,
                'source'    => 'driver_ledger',
            ]]
        ], 200);
    }

    // =========================
    // 2) Cash / Mobile Banking / Online Banking
    // =========================
    if (!in_array($paymentMethod, ['cash', 'mobile banking', 'online banking'], true)) {
        return response()->json([
            'success' => false,
            'message' => 'Invalid payment method.',
            'data' => [],
            'auto_select' => false,
            'selected_value' => null,
        ], 422);
    }

    // account_ledger_name theke আনবে
    $data = DB::table('account_ledger_name as al')
        ->join('bank_lists as b', function ($join) {
            $join->on(DB::raw('al."partyId"'), '=', DB::raw('b.id'))
                 ->whereRaw('al."partyType" = ?', ['B']);
        })
        ->leftJoin('companies as c', 'c.id', '=', 'b.companyId')
        ->when($r->company_id, function ($q) use ($r) {
            $q->where('b.companyId', $r->company_id);
        })
        ->where('b.status', 'active')
        ->selectRaw('
            al.id as ledger_id,
            al.name as ledger_name,
            al.code as ledger_code,
            al."partyType" as "partyType",
            al."partyId" as "partyId",
            al.company_id as "companyId",
            b.id as bank_id,
            b."bankName" as "bankName",
            b."shortName" as "shortName",
            b."bankaAccountType" as "bankaAccountType",
            c.id as company_id,
            c."nameEn" as company_name
        ')
        ->orderByRaw('al.name asc')
        ->get()
        ->map(function ($row) {
            return [
                // 'id'               => $row->bank_id,
                // 'value'            => $row->bank_id,
                'id'    => $row->ledger_id,
                'label'            => $row->ledger_name,
                'bankName'         => $row->bankName,
                'shortName'        => $row->shortName,
                'bankaAccountType' => $row->bankaAccountType,
                'ledger_id'        => $row->ledger_id,
                'ledger_name'      => $row->ledger_name,
                'ledger_code'      => $row->ledger_code,
                'partyType'        => $row->partyType,
                'partyId'          => $row->partyId,
                'companyId'        => $row->companyId,
                'company' => [
                    'id'     => $row->company_id,
                    'nameEn' => $row->company_name,
                ],
                'source' => 'bank_ledger',
            ];
        })
        ->values();

    return response()->json([
        'success' => true,
        'message' => 'Payment heads fetched successfully.',
        'mode' => 'bank',
        'auto_select' => false,
        'selected_value' => null,
        'data' => $data,
    ], 200);
}


}