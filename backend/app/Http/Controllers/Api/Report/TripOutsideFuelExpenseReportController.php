<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TripOutsideFuelExpenseReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class TripOutsideFuelExpenseReportController extends Controller
{
    public function index(Request $request, TripOutsideFuelExpenseReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],

            'fromDate' => ['nullable', 'date'],
            'toDate'   => ['nullable', 'date', 'after_or_equal:fromDate'],

            'tripId' => ['nullable'],
            'tripIds' => ['nullable'],

            'vehicleId' => ['nullable'],
            'vehicleIds' => ['nullable'],

            'driverId' => ['nullable'],
            'driverIds' => ['nullable'],

            'headId' => ['nullable'],
            'headIds' => ['nullable'],

            'fuelId' => ['nullable'],
            'fuelIds' => ['nullable'],

            'companyId' => ['nullable'],
            'companyIds' => ['nullable'],

            'vendorId' => ['nullable'],
            'vendorIds' => ['nullable'],

            'customerId' => ['nullable'],
            'customerIds' => ['nullable'],

            'tripType' => ['nullable'],
            'vehicleArrangement' => ['nullable'],

            'sourceType' => ['nullable'],
            'paymentSource' => ['nullable'],

            'search' => ['nullable', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        try {
            $filters = [
                'startDate' => $request->query('startDate') ?: $request->query('fromDate'),
                'endDate'   => $request->query('endDate') ?: $request->query('toDate'),

                'tripIds' => $request->query('tripIds', $request->query('tripId')),
                'vehicleIds' => $request->query('vehicleIds', $request->query('vehicleId')),
                'driverIds' => $request->query('driverIds', $request->query('driverId')),

                'headIds' => $request->query('headIds', $request->query('headId')),
                'fuelIds' => $request->query('fuelIds', $request->query('fuelId')),

                'companyIds' => $request->query('companyIds', $request->query('companyId')),
                'vendorIds' => $request->query('vendorIds', $request->query('vendorId')),
                'customerIds' => $request->query('customerIds', $request->query('customerId')),

                'tripType' => $request->query('tripType'),
                'vehicleArrangement' => $request->query('vehicleArrangement'),

                'sourceType' => $request->query('sourceType'),
                'paymentSource' => $request->query('paymentSource'),

                'search' => $request->query('search'),
            ];

            return response()->json(
                $service->report($filters)
            );
        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Outside fuel expense report failed.', 500);
        }
    }
}
