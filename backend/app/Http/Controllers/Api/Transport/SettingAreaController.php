<?php

namespace App\Http\Controllers\Api\Transport;
use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\SettingAreaResource;
use App\Models\SettingArea;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SettingAreaController extends Controller
{
    // ⚡ List with optional filters
    public function index111(Request $r)
{
    $q = SettingArea::query();

    if ($r->type) $q->where('type', $r->type);
    if ($r->status) $q->where('status', $r->status);

    // 🔍 Search by name
    if ($r->search) {
        $q->where(function ($qq) use ($r) {
            $qq->where('area_name_en', 'ILIKE', "%{$r->search}%")
               ->orWhere('area_name_bn', 'ILIKE', "%{$r->search}%");
        });
    }

    $limit = $r->limit ?? 50;
    $areas = $q->latest('id')->paginate($limit);
    return SettingAreaResource::collection($areas);
}


public function index(Request $r)
{
    $q = SettingArea::query();

    if ($r->type) $q->where('type', $r->type);

    // 🔍 Filter by selected area id (from dropdown)
    if ($r->area_name_en) {
        $q->where('id', $r->area_name_en);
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

    if ($r->status) $q->where('status', $r->status);


    $limit = $r->limit ?? 50;
    $areas = $q->latest('id')->paginate($limit);

    // return SettingAreaResource::collection($areas);

    return SettingAreaResource::collection($areas)->additional([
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
            $area = SettingArea::create($r->all());
            DB::commit();
            return response()->json(['message' => 'Created successfully', 'data' => new SettingAreaResource($area)], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // ⚡ Show
    public function show($id)
    {
        $area = SettingArea::findOrFail($id);
        return new SettingAreaResource($area);
    }

    // ⚡ Update full data
    public function update(Request $r, $id)
    {
        $area = SettingArea::findOrFail($id);
        $r->merge(['app_by' => auth()->user()->id]);
        $area->update($r->all());
        return response()->json(['message' => 'Updated successfully', 'data' => new SettingAreaResource($area)]);
    }

    // ⚡ Update only status
    public function updateStatus(Request $r, $id)
    {
        $area = SettingArea::findOrFail($id);
        $area->status = $r->status ?? 'inactive';
        // $area->app_by = $r->app_by ?? null;
        $area->app_by = auth()->user()->id;
        $area->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new SettingAreaResource($area),
        ]);
    }

    // ⚡ Delete
    public function destroy($id)
    {
        SettingArea::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }

    public function getAreaActiveList()
    {
      $areaActiveList = SettingArea::where('status', 'active')
        ->select('id', 'area_name_en','area_name_bn')
        ->get();
      return response()->json([
        'data' => $areaActiveList
      ], 200);
    }

}
