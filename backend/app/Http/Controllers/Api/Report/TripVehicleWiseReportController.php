<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TripVehicleWiseReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class TripVehicleWiseReportController extends Controller
{
    public function index(Request $request, TripVehicleWiseReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate' => ['nullable', 'date', 'after_or_equal:startDate'],

            'fromDate' => ['nullable', 'date'],
            'toDate' => ['nullable', 'date', 'after_or_equal:fromDate'],

            'vehicleId' => ['nullable'],
            'vehicleIds' => ['nullable'],

            'companyId' => ['nullable'],
            'companyIds' => ['nullable'],

            'vehicleTypeId' => ['nullable'],
            'vehicleTypeIds' => ['nullable'],

            'ownership' => ['nullable'],
            'fuelType' => ['nullable'],
            'bodyType' => ['nullable'],

            'vendorId' => ['nullable'],
            'vendorIds' => ['nullable'],

            'customerId' => ['nullable'],
            'customerIds' => ['nullable'],

            'tripType' => ['nullable'],
            'vehicleArrangement' => ['nullable'],

            'search' => ['nullable', 'string'],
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

                'vehicleIds' => $request->query('vehicleIds', $request->query('vehicleId')),
                'companyIds' => $request->query('companyIds', $request->query('companyId')),
                'vehicleTypeIds' => $request->query('vehicleTypeIds', $request->query('vehicleTypeId')),

                'ownership' => $request->query('ownership'),
                'fuelType' => $request->query('fuelType'),
                'bodyType' => $request->query('bodyType'),

                'vendorIds' => $request->query('vendorIds', $request->query('vendorId')),
                'customerIds' => $request->query('customerIds', $request->query('customerId')),

                'tripType' => $request->query('tripType'),
                'vehicleArrangement' => $request->query('vehicleArrangement'),

                'search' => $request->query('search'),
            ];

            return response()->json(
                $service->report($filters)
            );
        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Vehicle wise operation report failed.', 500);
        }
    }
}
