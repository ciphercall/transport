<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TWorkshop;
use App\Http\Resources\Transport\TWorkshopResource;
use Illuminate\Support\Facades\DB;

class TWorkShopController extends Controller
{
    public function indexOld()
    {
        $rows = TWorkshop::latest()->paginate(20);
        return TWorkshopResource::collection($rows);
    }

    public function index(Request $r)
    {
        $q = TWorkshop::query();

        if ($r->company_id) $q->where('company_id', $r->company_id);
        if ($r->workshop_type) $q->where('workshop_type', $r->workshop_type);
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
        $wshops = $q->latest('id')->paginate($limit);
        // return TWorkshopResource::collection($wshops);
        return TWorkshopResource::collection($wshops)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
            ],
        ]);
    }

    public function store(Request $r)
    {
        DB::beginTransaction();
        try {
            $r->merge(['cr_by' => auth()->user()->id]);
            $row = TWorkshop::create($r->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new TWorkshopResource($row)]);
        } catch (\Throwable $th) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $th->getMessage()], 500);
        }
    }

    public function show($id)
    {
        $row = TWorkshop::findOrFail($id);
        return new TWorkshopResource($row);
    }

    public function update(Request $r, $id)
    {
        $row = TWorkshop::findOrFail($id);
        $r->merge(['app_by' => auth()->user()->id]);
        $row->update($r->all());
        return response()->json(['success' => true, 'data' => new TWorkshopResource($row)]);
    }

    public function destroy($id)
    {
        TWorkshop::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }



    // ✅ Fast Status Toggle API
    // public function updateStatus($id)
    // {
    //     $row = TWorkshop::findOrFail($id);
    //     $row->status = $row->status === 'active' ? 'inactive' : 'active';
    //     $row->save();

    //     return response()->json([
    //         'success' => true,
    //         'status' => $row->status,
    //         'message' => 'Status updated successfully'
    //     ]);
    // }
    public function updateStatus(Request $r, $id)
    {
        $row = TWorkshop::findOrFail($id);
        $row->status = $r->status ?? 'active';
        // $row->app_by = $r->app_by ?? null;
        $row->app_by = auth()->user()->id;
        $row->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TWorkshopResource($row),
        ]);
    }



}
