<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\MaintenanceDashboardReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MaintenanceDashboardReportController extends Controller
{
    public function index(Request $request, MaintenanceDashboardReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],

            'companyId'   => ['nullable', 'integer'],
            'sectorId'    => ['nullable', 'integer'],
            'vehicleId'   => ['nullable', 'integer'],
            'workshopId'  => ['nullable', 'integer'],
            'issueTypeId' => ['nullable', 'integer'],
            'mechanicId'  => ['nullable', 'integer'],

            'status'        => ['nullable', 'string'],
            'jobStatus'     => ['nullable', 'string'],
            'requestStatus' => ['nullable', 'string'],
            'priority'      => ['nullable', 'string'],

            'limit' => ['nullable', 'integer', 'min:1', 'max:500'],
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
            'message' => 'Maintenance dashboard report loaded successfully.',
            'data' => $data,
        ]);
    }
}
