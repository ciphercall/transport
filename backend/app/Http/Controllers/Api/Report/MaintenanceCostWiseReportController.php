<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\MaintenanceReport\MaintenanceCostWiseReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class MaintenanceCostWiseReportController extends Controller
{
    public function index(Request $request, MaintenanceCostWiseReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],
            'dateType'  => ['nullable', 'string', 'in:job,request,created,purchase'],

            'jobId'  => ['nullable'],
            'jobIds' => ['nullable'],

            'maintenanceRequestId'  => ['nullable'],
            'maintenanceRequestIds' => ['nullable'],

            'status'        => ['nullable', 'string'],
            'requestStatus' => ['nullable', 'string'],
            'vehicleStatus' => ['nullable', 'string'],
            'ownership'     => ['nullable', 'string'],
            'priority'      => ['nullable', 'string'],
            'jobType'       => ['nullable', 'string'],

            'vehicleId'  => ['nullable'],
            'vehicleIds' => ['nullable'],

            'companyId'  => ['nullable'],
            'companyIds' => ['nullable'],

            'vehicleTypeId'  => ['nullable'],
            'vehicleTypeIds' => ['nullable'],

            'vehicleModelId'  => ['nullable'],
            'vehicleModelIds' => ['nullable'],

            'workshopId'  => ['nullable'],
            'workshopIds' => ['nullable'],

            'sectorId'  => ['nullable'],
            'sectorIds' => ['nullable'],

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

            'costType'  => ['nullable', 'string', 'in:all,labor,parts,other,tax,discount,grand'],
            'costRange' => ['nullable', 'string', 'in:all,zero,low,medium,high'],

            'minCost' => ['nullable', 'numeric'],
            'maxCost' => ['nullable', 'numeric'],

            'minLaborCost' => ['nullable', 'numeric'],
            'maxLaborCost' => ['nullable', 'numeric'],

            'minPartsCost' => ['nullable', 'numeric'],
            'maxPartsCost' => ['nullable', 'numeric'],

            'minOtherCost' => ['nullable', 'numeric'],
            'maxOtherCost' => ['nullable', 'numeric'],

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
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Maintenance cost wise report loading failed.', 500);
        }
    }
}