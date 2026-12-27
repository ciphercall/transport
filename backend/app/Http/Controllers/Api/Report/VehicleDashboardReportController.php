<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\VehicleDashboardReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VehicleDashboardReportController extends Controller
{
    public function index(Request $request, VehicleDashboardReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],

            'companyId' => ['nullable', 'integer'],
            'sectorId'  => ['nullable', 'integer'],
            'vehicleId' => ['nullable', 'integer'],
            'status'    => ['nullable', 'string'],

            'limit'     => ['nullable', 'integer', 'min:1', 'max:500'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $data = $service->report($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Vehicle dashboard report loaded successfully.',
            'data' => $data,
        ]);
    }
}