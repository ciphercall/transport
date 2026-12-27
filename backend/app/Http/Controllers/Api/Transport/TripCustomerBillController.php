<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TripCustomerBillResource;
use App\Models\TripCustomerBill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\TTrip;
use Carbon\Carbon;

class TripCustomerBillController extends Controller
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

        $q = TripCustomerBill::query();

        if ($r->trip_id)     $q->where('trip_id', $r->trip_id);
        if ($r->customer_id)  $q->where('customer_id', $r->customer_id);
        if ($r->head_id)  $q->where('head_id', $r->head_id);

        if ($r->filled('driverId')) {
            $driverIds = $makeIds($r->driverId);

            if (!empty($driverIds)) {
                $q->whereHas('trip', function ($query) use ($driverIds) {
                    $query->whereIn('driverId', $driverIds);
                });
            }
        }

        if ($start_date && $end_date) {
            $q->whereBetween('date', [$start_date, $end_date]);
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

        //Total Amount -

        $totalAmount = (clone $q)
        ->selectRaw('COALESCE(SUM(amount), 0) as total_amount')
        ->value('total_amount');


        if ($r->status) $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $points = $q->latest('id')->paginate($limit);

        return TripCustomerBillResource::collection($points)->additional([
            'meta' => [
                'total'         => $points->total(),
                'current_page'  => $points->currentPage(),
                'last_page'     => $points->lastPage(),
                'per_page'      => $points->perPage(),
                'totalStatus'  => $totalStatus,
                'totalAmount'   => (float) ($totalAmount ?? 0),
            ],
        ]);
    }


    // ➕ Store (no validation)
    public function store00(Request $r)
    {
        DB::beginTransaction();
        try {
            //add
            $r->merge([
                'loadPointIds' => is_array($r->loadPointIds)
                    ? $r->loadPointIds
                    : json_decode($r->loadPointIds, true),

                'unloadPointIds' => is_array($r->unloadPointIds)
                    ? $r->unloadPointIds
                    : json_decode($r->unloadPointIds, true),
            ]);
            $r->merge(['cr_by' => auth()->user()->id]);
            $bill = TripCustomerBill::create($r->all());
            DB::commit();
            return response()->json([
                'message' => 'Customer bill created successfully',
                'data'    => new TripCustomerBillResource($bill)
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function store(Request $r)
    {
        $r->validate([
            'trip_id'         => 'required|integer|exists:t_trips,id',
            'customer_id'     => 'required|integer|exists:dealers,id',
            'head_id'         => 'required|integer|exists:account_ledger_name,id',
            'date'            => 'required|date',
            'voucher_number'  => 'required|string|max:100',
            'amount'          => 'required|numeric|min:0',
            'reference_name'  => 'nullable|string|max:255',
            'reference_phone' => 'nullable|string|max:50',
            'trip_type'       => 'nullable|string|max:50',
            'note'            => 'nullable|string',
        ]);

        DB::beginTransaction();

        try {
            $trip = TTrip::lockForUpdate()->findOrFail($r->trip_id);

            // load point array handle
            $loadPointIds = $r->input('loadPointIds', $r->input('load_point', []));
            if (!is_array($loadPointIds)) {
                $decoded = json_decode($loadPointIds, true);
                $loadPointIds = is_array($decoded) ? $decoded : [];
            }

            // unload point array handle
            $unloadPointIds = $r->input('unloadPointIds', $r->input('unload_point', []));
            if (!is_array($unloadPointIds)) {
                $decoded = json_decode($unloadPointIds, true);
                $unloadPointIds = is_array($decoded) ? $decoded : [];
            }

            $bill = TripCustomerBill::create([
                'trip_id'         => $trip->id,
                'customer_id'     => $r->customer_id,
                'head_id'         => $r->head_id,
                'date'            => Carbon::parse($r->date)->format('Y-m-d'),
                'voucher_number'  => $r->voucher_number,
                'amount'          => $r->amount,

                // frontend snake_case -> db camelCase
                'referenceName'   => $r->reference_name,
                'phoneNumber'     => $r->reference_phone,
                'tripType'        => $r->trip_type,
                'loadPointIds'    => $loadPointIds,
                'unloadPointIds'  => $unloadPointIds,
                'note'            => $r->note,

                'cr_by'           => auth()->id(),
                'status'          => 'pending',
            ]);

            // trip wise customer bill total update
            $sumCustomerBill = TripCustomerBill::where('trip_id', $trip->id)->sum('amount');

            $trip->update([
                'customerId'       => $r->customer_id ?? $trip->customerId,
                'customerName'     => $r->reference_name ?? $trip->customerName,
                'referencePhone'   => $r->reference_phone ?? $trip->referencePhone,
                'totalCustomerBill'=> $sumCustomerBill,
                'updatedBy'        => auth()->id(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Customer bill created successfully',
                'data'    => new TripCustomerBillResource(
                    $bill->load([
                        'trip.vehicleInfo',
                        'trip.driverInfo',
                        'trip.helperInfo',
                        'customer',
                        'accountLedgerName',
                        'createdBy',
                        'approvedBy',
                    ])
                ),
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }



    // 🔍 Show
    public function show($id)
    {
        $bill = TripCustomerBill::with('customer:id,tradeName')->findOrFail($id);
        return new TripCustomerBillResource($bill);
    }

    // ✏️ Update
    public function update00(Request $r, $id)
    {
        $bill = TripCustomerBill::findOrFail($id);
        //add
        $r->merge([
            'loadPointIds' => is_array($r->loadPointIds)
                ? $r->loadPointIds
                : json_decode($r->loadPointIds, true),

            'unloadPointIds' => is_array($r->unloadPointIds)
                ? $r->unloadPointIds
                : json_decode($r->unloadPointIds, true),
        ]);
        $r->merge(['app_by' => auth()->user()->id]);
        $bill->update($r->all());
        return response()->json([
            'message' => 'Updated successfully',
            'data'    => new TripCustomerBillResource($bill)
        ]);
    }

    public function update(Request $r, $id)
{
    $r->validate([
        'trip_id'         => 'required|integer|exists:t_trips,id',
        'customer_id'     => 'required|integer|exists:dealers,id',
        'head_id'         => 'required|integer|exists:account_ledger_name,id',
        'date'            => 'required|date',
        'voucher_number'  => 'required|string|max:100',
        'amount'          => 'required|numeric|min:0',
        'reference_name'  => 'nullable|string|max:255',
        'reference_phone' => 'nullable|string|max:50',
        'trip_type'       => 'nullable|string|max:50',
        'note'            => 'nullable|string',
    ]);

    DB::beginTransaction();

    try {
        $bill = TripCustomerBill::lockForUpdate()->findOrFail($id);

        $oldTripId = $bill->trip_id;

        $trip = TTrip::lockForUpdate()->findOrFail($r->trip_id);

        // load point array handle
        $loadPointIds = $r->input('loadPointIds', $r->input('load_point', []));
        if (!is_array($loadPointIds)) {
            $decoded = json_decode($loadPointIds, true);
            $loadPointIds = is_array($decoded) ? $decoded : [];
        }

        // unload point array handle
        $unloadPointIds = $r->input('unloadPointIds', $r->input('unload_point', []));
        if (!is_array($unloadPointIds)) {
            $decoded = json_decode($unloadPointIds, true);
            $unloadPointIds = is_array($decoded) ? $decoded : [];
        }

        $bill->update([
            'trip_id'        => $trip->id,
            'customer_id'    => $r->customer_id,
            'head_id'        => $r->head_id,
            'date'           => Carbon::parse($r->date)->format('Y-m-d'),
            'voucher_number' => $r->voucher_number,
            'amount'         => $r->amount,

            // frontend snake_case -> db camelCase
            'referenceName'  => $r->reference_name,
            'phoneNumber'    => $r->reference_phone,
            'tripType'       => $r->trip_type,
            'loadPointIds'   => $loadPointIds,
            'unloadPointIds' => $unloadPointIds,
            'note'           => $r->note,

            'app_by'         => auth()->id(),
        ]);

        // new/current trip total update
        $sumCustomerBill = TripCustomerBill::where('trip_id', $trip->id)->sum('amount');

        $trip->update([
            'customerId'        => $r->customer_id ?? $trip->customerId,
            'customerName'      => $r->reference_name ?? $trip->customerName,
            'referencePhone'    => $r->reference_phone ?? $trip->referencePhone,
            'totalCustomerBill' => $sumCustomerBill,
            'updatedBy'         => auth()->id(),
        ]);

        // old trip total update (if trip changed)
        if ((int) $oldTripId !== (int) $trip->id) {
            $oldTrip = TTrip::find($oldTripId);
            if ($oldTrip) {
                $oldTrip->update([
                    'totalCustomerBill' => TripCustomerBill::where('trip_id', $oldTripId)->sum('amount'),
                    'updatedBy'         => auth()->id(),
                ]);
            }
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Updated successfully',
            'data'    => new TripCustomerBillResource(
                $bill->fresh()->load([
                    'trip.vehicleInfo',
                    'trip.driverInfo',
                    'trip.helperInfo',
                    'customer',
                    'accountLedgerName',
                    'createdBy',
                    'approvedBy',
                ])
            )
        ]);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

    // ⚡ Status Update
    public function updateStatus(Request $r, $id)
    {
        $bill = TripCustomerBill::findOrFail($id);
        $bill->status = $r->status ?? 'approved';
        // $bill->app_by = $r->app_by ?? null;
        $bill->app_by = auth()->user()->id;

        $bill->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TripCustomerBillResource($bill)
        ]);
    }

    // ❌ Delete
    public function destroy($id)
    {
        TripCustomerBill::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}