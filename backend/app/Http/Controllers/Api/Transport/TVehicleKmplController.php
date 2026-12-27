<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TVehicleKmplSet;
use App\Http\Resources\Transport\TVehicleKmplSetResource;
use App\Models\TVehicleKmplDetail;
use Illuminate\Support\Facades\DB;


class TVehicleKmplController extends Controller
{

    public function index(Request $r)
    {
        $startDate = $r->startDate ?? now()->subMonth()->format('Y-m-d');
        $endDate = $r->endDate ?? now()->format('Y-m-d');

            /*
        |--------------------------------------------------------------------------
        | Multi ID Helper
        |--------------------------------------------------------------------------
        */
        $makeIds = function ($value) {
            if ($value === null || $value === '') {
                return [];
            }

            if (is_array($value)) {
                $ids = $value;
            } else {
                $value = trim((string) $value);

                if ($value === '' || strtolower($value) === 'all') {
                    return [];
                }

                $ids = explode(',', $value);
            }

            return collect($ids)
                ->map(fn ($id) => trim((string) $id))
                ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
                ->unique()
                ->values()
                ->all();
        };

        $q = TVehicleKmplSet::query();

        if ($r->filled('vehicle_id')) {
            $vehicleIds = $makeIds($r->vehicle_id);

            if (!empty($vehicleIds)) {
                $q->whereIn('vehicle_id', $vehicleIds);
            }
        }
        if ($r->filled('employee_id')) {
            $employeeIds = $makeIds($r->employee_id);

            if (!empty($employeeIds)) {
                $q->whereIn('employee_id', $employeeIds);
            }
        }
        if ($startDate && $endDate) {
                $q->whereBetween('record_date', [$startDate, $endDate]);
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

       //Total Standard KMPL

        $kmplSetIds = (clone $q)->pluck('id')->toArray();

        $totalStandardKmpl = 0;

        if (!empty($kmplSetIds)) {
            $totalStandardKmpl = DB::table('t_vehicle_kmpl_details')
                ->whereIn('kmpl_set_id', $kmplSetIds)
                ->selectRaw('COALESCE(SUM(standard_kmpl), 0) as total_standard_kmpl')
                ->value('total_standard_kmpl');
        }

        if ($r->status) {
            $q->where('status', $r->status);
        }
        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        return TVehicleKmplSetResource::collection($rows)->additional([
            'meta' => [
                'total'         => $rows->total(),
                'current_page'  => $rows->currentPage(),
                'last_page'     => $rows->lastPage(),
                'per_page'      => $rows->perPage(),
                'totalStatus'  => $totalStatus,
                'totalStandardKmpl' => (float) ($totalStandardKmpl ?? 0),
            ],
        ]);
    }

    public function store(Request $request)
    {
        DB::beginTransaction();
        try {
            // Create kmpl set record
            $kmplS = TVehicleKmplSet::create([
                'company_id' => $request->company_id,
                'vehicle_id' => $request->vehicle_id,
                'record_date' => $request->record_date,
                'employee_id' => $request->employee_id,
                'remarks' => $request->remarks,
                'cr_by' => auth()->id(),
                'app_by' => null,
                'status' => 'draft',
            ]);

            // Create kmpl details
            foreach ($request->details as $detail) {
                TVehicleKmplDetail::create([
                    'kmpl_set_id' => $kmplS->id,
                    'fuel_type' => $detail['fuel_type'],
                    'standard_kmpl' => $detail['standard_kmpl'],
                    'is_active' => $detail['is_active'],
                ]);
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Vehicle Kmpl Set created successfully.',
                'data' => new TVehicleKmplSetResource($kmplS)
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while creating the Kmpl Set.', 500);
        }
    }



    public function show($id)
    {
        $row = TVehicleKmplSet::findOrFail($id);
        return new TVehicleKmplSetResource($row);
    }


    public function update(Request $request, $id)
    {
        // Find the kmpl record by ID
        $kmplS = TVehicleKmplSet::find($id);

        if (!$kmplS) {
            return response()->json([
                'status' => 'error',
                'message' => 'Vehicle Kmpl Set not found.'
            ], 404);
        }

        // Check if the status is 'active', in which case it cannot be updated
        if (in_array($kmplS->status, ['active'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Cannot update an active Vehicle Kmpl Set.'
            ], 403);  // HTTP status 403: Forbidden
        }

        DB::beginTransaction();
        try {
            // Update kmpl set record
            $kmplS->update([
                'company_id' => $request->company_id,
                'vehicle_id' => $request->vehicle_id,
                'record_date' => $request->record_date,
                'employee_id' => $request->employee_id,
                'remarks' => $request->remarks,
                'app_by' => $request->app_by,
            ]);

            // Delete and recreate kmpl details
            TVehicleKmplDetail::where('kmpl_set_id', $kmplS->id)->delete();
            foreach ($request->details as $detail) {
                TVehicleKmplDetail::create([
                    'kmpl_set_id' => $kmplS->id,
                    'fuel_type' => $detail['fuel_type'],
                    'standard_kmpl' => $detail['standard_kmpl'],
                    'is_active' => $detail['is_active'],
                ]);
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Vehicle Kmpl Set updated successfully.',
                'data' => $kmplS->load('details')
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'An error occurred while updating the Vehicle Kmpl Set.', 500);
        }
    }


    public function destroy($id)
    {
        $row = TVehicleKmplSet::find($id);
        if (!$row) {
            return response()->json(['message' => 'Vehicle Kmpl Set not found'], 404);
        }
        $row->delete();
        return response()->json([
            'message' => 'Vehicle Kmpl Set deleted successfully',
        ],200);
    }

    public function updateStatus(Request $r, $id)
    {
        $row = TVehicleKmplSet::findOrFail($id);
        $row->status = $r->status ?? 'draft';
        // $row->app_by = $r->app_by ?? null;
        $row->app_by = auth()->user()->id;
        $row->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TVehicleKmplSetResource($row),
        ]);
    }
}
