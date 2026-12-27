<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TripExpenseResource;
use App\Models\TripExpense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TripExpenseController extends Controller
{
    // 📄 Index
    public function index00(Request $r)
    {
        $q = TripExpense::query()->with('vehicle:id,vehicle_number');

        if ($r->trip_id) $q->where('trip_id', $r->trip_id);
        if ($r->driver_id) $q->where('driver_id', $r->driver_id);
        if ($r->status) $q->where('status', $r->status);
        if ($r->date) $q->whereDate('date', $r->date);

        $data = $q->latest('id')->paginate(50);
        return TripExpenseResource::collection($data);
    }

    public function index(Request $r)
{
    $start_date = $r->start_date ?? now()->subYear()->format('Y-m-d');
    $end_date   = $r->end_date ?? now()->format('Y-m-d');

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

    $q = TripExpense::query();

    if ($r->filled('trip_id')) {
        $q->where('trip_id', $r->trip_id);
    }

    if ($r->filled('expense_head_id')) {
        $q->where('expense_head_id', $r->expense_head_id);
    }

    //Driver Filter

    $driverValue = $r->input('driver_id', $r->input('driverId'));
    $driverIds = $makeIds($driverValue);

    if (!empty($driverIds)) {
        $q->whereIn('driver_id', $driverIds);
    }

     //Vehicle Filter

    $vehicleValue = $r->input('vehicle_id', $r->input('vehicleId'));
    $vehicleIds = $makeIds($vehicleValue);

    if (!empty($vehicleIds)) {
        $q->whereIn('vehicle_id', $vehicleIds);
    }

    if ($start_date && $end_date) {
        $q->whereBetween('date', [$start_date, $end_date]);
    }

    /*
    |--------------------------------------------------------------------------
    | Status Count - without status filter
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

    // Total Amount - without status filter

    $totalAmount = (clone $q)
        ->selectRaw('COALESCE(SUM(amount), 0) as total_amount')
        ->value('total_amount');

    /*
    |--------------------------------------------------------------------------
    | Status Filter
    |--------------------------------------------------------------------------
    */
    if ($r->filled('status')) {
        $q->where('status', $r->status);
    }

    $limit = $r->limit ?? 200;

    $points = $q->latest('id')->paginate($limit);

    return TripExpenseResource::collection($points)->additional([
        'summary' => [
            'total'        => $points->total(),
            'current_page' => $points->currentPage(),
            'last_page'    => $points->lastPage(),
            'per_page'     => $points->perPage(),

            'totalStatus'  => $totalStatus,
            'totalAmount'  => (float) ($totalAmount ?? 0),
        ],
    ]);
}


    // ➕ Store (no validation)
    public function store(Request $r)
    {
        DB::beginTransaction();
        try {
            $r->merge(['cr_by' => auth()->user()->id]);
            $expense = TripExpense::create($r->all());
            DB::commit();
            return response()->json([
                'message' => 'Trip expense created successfully',
                'data'    => new TripExpenseResource($expense)
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // 🔍 Show
    public function show($id)
    {
        $expense = TripExpense::with('vehicle:id,vehicle_number')->findOrFail($id);
        return new TripExpenseResource($expense);
    }

    // ✏️ Update
    public function update(Request $r, $id)
    {
        $expense = TripExpense::findOrFail($id);
        $r->merge(['app_by' => auth()->user()->id]);
        $expense->update($r->all());
        return response()->json([
            'message' => 'Updated successfully',
            'data'    => new TripExpenseResource($expense)
        ]);
    }

    // ⚡ Status Update
    public function updateStatus(Request $r, $id)
    {
        $expense = TripExpense::findOrFail($id);
        $expense->status = $r->status ?? 'approved';
        // $expense->app_by = $r->app_by ?? null;
        $expense->app_by = auth()->user()->id;
        $expense->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TripExpenseResource($expense)
        ]);
    }

    // ❌ Delete
    public function destroy($id)
    {
        TripExpense::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}