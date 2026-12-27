<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\MaintenanceReport\MaintenanceGeneralReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class MaintenanceGeneralReportController extends Controller
{
    public function index(Request $request, MaintenanceGeneralReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],
            'dateType'  => ['nullable', 'string', 'in:job,request,created'],

            'jobId'  => ['nullable'],
            'jobIds' => ['nullable'],

            'maintenanceRequestId'  => ['nullable'],
            'maintenanceRequestIds' => ['nullable'],

            'status'        => ['nullable', 'string'],
            'requestStatus' => ['nullable', 'string'],
            'priority'      => ['nullable', 'string'],
            'jobType'       => ['nullable', 'string'],

            'vehicleId'   => ['nullable'],
            'vehicleIds'  => ['nullable'],
            'workshopId'  => ['nullable'],
            'workshopIds' => ['nullable'],
            'sectorId'    => ['nullable'],
            'sectorIds'   => ['nullable'],

            'issueTypeId'  => ['nullable'],
            'issueTypeIds' => ['nullable'],

            'mechanicId'  => ['nullable'],
            'mechanicIds' => ['nullable'],

            'driverId'  => ['nullable'],
            'driverIds' => ['nullable'],

            'performedBy'    => ['nullable'],
            'performedByIds' => ['nullable'],

            'partId'  => ['nullable'],
            'partIds' => ['nullable'],

            'subCategoryId'  => ['nullable'],
            'subCategoryIds' => ['nullable'],

            'childCategoryId'  => ['nullable'],
            'childCategoryIds' => ['nullable'],

            'source'     => ['nullable', 'string'],
            'isWarranty' => ['nullable'],

            'minCost' => ['nullable', 'numeric'],
            'maxCost' => ['nullable', 'numeric'],

            'search' => ['nullable', 'string', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        try {
            return response()->json(
                $service->report($request->all()),
                200
            );
        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Maintenance general report loading failed.', 500);
        }
    }
}
