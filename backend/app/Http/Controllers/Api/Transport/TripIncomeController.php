<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TripIncomeResource;
use App\Models\TripIncome;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TripIncomeController extends Controller
{
    // 📄 Index
    public function index(Request $r)
    {
        $startDate = $r->startDate ?? now()->subMonth()->format('Y-m-d');
        $endDate = $r->endDate ?? now()->format('Y-m-d');
        $q = TripIncome::query();
        if ($r->trip_id)     $q->where('trip_id', $r->trip_id);
        if ($r->customer_id)  $q->where('customer_id', $r->customer_id);
        if ($r->driver_id)  $q->where('driver_id', $r->driver_id);
        if ($r->vehicle_id)  $q->where('vehicle_id', $r->vehicle_id);
        if ($startDate && $endDate) {
            $q->whereBetween('income_date', [$startDate, $endDate]);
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

        if ($r->status)      $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $incomes = $q->latest('id')->paginate($limit);

        return TripIncomeResource::collection($incomes)->additional([
            'meta' => [
                'total'         => $incomes->total(),
                'current_page'  => $incomes->currentPage(),
                'last_page'     => $incomes->lastPage(),
                'per_page'      => $incomes->perPage(),
                'totalStatus'  => $totalStatus,
            ],
        ]);
    }

    // ➕ Store (No validation for max performance)
    public function store(Request $r)
    {
        DB::beginTransaction();
        try {
            $r->merge(['cr_by' => auth()->user()->id]);
            $income = TripIncome::create($r->all());
            DB::commit();
            return response()->json([
                'message' => 'Trip income created successfully',
                'data'    => new TripIncomeResource($income)
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // 🔍 Show
    public function show($id)
    {
        $income = TripIncome::with('vehicle:id,tVehicleNo')->findOrFail($id);
        return new TripIncomeResource($income);
    }

    // ✏️ Update
    public function update(Request $r, $id)
    {
        $income = TripIncome::findOrFail($id);
        $r->merge(['app_by' => auth()->user()->id]);
        $income->update($r->all());
        return response()->json([
            'message' => 'Updated successfully',
            'data'    => new TripIncomeResource($income)
        ]);
    }

    // ⚡ Status Update
    public function updateStatus(Request $r, $id)
    {
        $income = TripIncome::findOrFail($id);
        $income->status = $r->status ?? 'approved';
        // $income->app_by = $r->app_by ?? null;
        $income->app_by = auth()->user()->id;

        $income->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TripIncomeResource($income)
        ]);
    }

    // ❌ Delete
    public function destroy($id)
    {
        TripIncome::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}