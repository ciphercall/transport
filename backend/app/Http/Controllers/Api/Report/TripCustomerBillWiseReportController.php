<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TripCustomerBillReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class TripCustomerBillWiseReportController extends Controller
{
    public function index(Request $request, TripCustomerBillReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate' => ['nullable', 'date', 'after_or_equal:startDate'],

            'fromDate' => ['nullable', 'date'],
            'toDate' => ['nullable', 'date', 'after_or_equal:fromDate'],

            'tripId' => ['nullable'],
            'tripIds' => ['nullable'],

            'customerId' => ['nullable'],
            'customerIds' => ['nullable'],

            'headId' => ['nullable'],
            'headIds' => ['nullable'],

            'vehicleId' => ['nullable'],
            'vehicleIds' => ['nullable'],

            'vendorId' => ['nullable'],
            'vendorIds' => ['nullable'],

            'companyId' => ['nullable'],
            'companyIds' => ['nullable'],

            'tripDepartmentId' => ['nullable'],
            'tripDepartmentIds' => ['nullable'],

            'loadPointId' => ['nullable'],
            'loadPointIds' => ['nullable'],

            'unloadPointId' => ['nullable'],
            'unloadPointIds' => ['nullable'],

            'tripType' => ['nullable'],
            'vehicleMode' => ['nullable'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $filters = [
                'startDate' => $request->query('startDate') ?: $request->query('fromDate'),
                'endDate' => $request->query('endDate') ?: $request->query('toDate'),

                'tripIds' => $request->query('tripIds', $request->query('tripId')),
                'customerIds' => $request->query('customerIds', $request->query('customerId')),
                'headIds' => $request->query('headIds', $request->query('headId')),
                'vehicleIds' => $request->query('vehicleIds', $request->query('vehicleId')),
                'vendorIds' => $request->query('vendorIds', $request->query('vendorId')),
                'companyIds' => $request->query('companyIds', $request->query('companyId')),
                'tripDepartmentIds' => $request->query('tripDepartmentIds', $request->query('tripDepartmentId')),

                'loadPointIds' => $request->query('loadPointIds', $request->query('loadPointId')),
                'unloadPointIds' => $request->query('unloadPointIds', $request->query('unloadPointId')),

                'tripType' => $request->query('tripType'),
                'vehicleMode' => $request->query('vehicleMode'),
            ];

            return response()->json(
                $service->report($filters)
            );
        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Customer bill wise report failed.', 500);
        }
    }
}
