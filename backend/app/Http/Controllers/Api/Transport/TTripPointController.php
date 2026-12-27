<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TTripPointResource;
use App\Models\TTripPoint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TTripPointController extends Controller
{
    // ⚡ Fast index
    public function index(Request $r)
    {
        $q = TTripPoint::query();

        if ($r->trip_id) $q->where('trip_id', $r->trip_id);
        if ($r->point_type) $q->where('point_type', $r->point_type);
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

        if ($r->status) $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $points = $q->latest('id')->paginate($limit);
        // return TTripPointResource::collection($points);
        return TTripPointResource::collection($points)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
            ],
        ]);
    }

    // ⚡ Store (no validation)
    public function store(Request $r)
    {
        DB::beginTransaction();
        try {
            $r->merge(['cr_by' => auth()->user()->id]);
            $point = TTripPoint::create($r->all());
            DB::commit();
            return response()->json([
                'message' => 'Trip point created successfully',
                'data' => new TTripPointResource($point)
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // ⚡ Show
    public function show($id)
    {
        $point = TTripPoint::with('area:id,area_name_en')->findOrFail($id);
        return new TTripPointResource($point);
    }

    // ⚡ Update
    public function update(Request $r, $id)
    {
        $point = TTripPoint::findOrFail($id);
        $r->merge(['app_by' => auth()->user()->id]);
        $point->update($r->all());
        return response()->json([
            'message' => 'Updated successfully',
            'data' => new TTripPointResource($point)
        ]);
    }

    // ⚡ Status Update
    public function updateStatus(Request $r, $id)
    {
        $point = TTripPoint::findOrFail($id);
        $point->status = $r->status ?? 'inactive';
        // $point->app_by = $r->app_by ?? null;
        $point->app_by = auth()->user()->id;
        $point->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data' => new TTripPointResource($point)
        ]);
    }

    // ⚡ Delete
    public function destroy($id)
    {
        TTripPoint::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}