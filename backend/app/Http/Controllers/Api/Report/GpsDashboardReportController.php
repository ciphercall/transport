<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\GpsDashboardReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class GpsDashboardReportController extends Controller
{
    public function index(Request $request, GpsDashboardReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate'   => ['nullable', 'date'],
            'endDate'     => ['nullable', 'date', 'after_or_equal:startDate'],

            'companyId'   => ['nullable', 'integer'],
            'sectorId'    => ['nullable', 'integer'],
            'vehicleId'   => ['nullable', 'integer'],
            'gpsDeviceId' => ['nullable', 'integer'],

            'status'      => ['nullable', 'string'],

            // GPS logic controls
            'speedLimit'     => ['nullable', 'numeric', 'min:1', 'max:200'],
            'movingSpeed'    => ['nullable', 'numeric', 'min:0', 'max:100'],
            'offlineMinutes' => ['nullable', 'integer', 'min:1', 'max:10080'],

            'alertType' => ['nullable', 'string', 'max:100'],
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
            'message' => 'GPS dashboard report loaded successfully.',
            'data' => $data,
        ]);
    }
}