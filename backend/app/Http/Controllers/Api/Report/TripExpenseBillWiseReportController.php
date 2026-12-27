<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TripExpenseBillReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class TripExpenseBillWiseReportController extends Controller
{
    public function index(Request $request, TripExpenseBillReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],

            'fromDate' => ['nullable', 'date'],
            'toDate'   => ['nullable', 'date', 'after_or_equal:fromDate'],

            'tripId' => ['nullable'],
            'tripIds' => ['nullable'],

            'expenseHeadId' => ['nullable'],
            'expenseHeadIds' => ['nullable'],
            'headId' => ['nullable'],
            'headIds' => ['nullable'],

            'driverId' => ['nullable'],
            'driverIds' => ['nullable'],

            'vehicleId' => ['nullable'],
            'vehicleIds' => ['nullable'],

            'vendorId' => ['nullable'],
            'vendorIds' => ['nullable'],

            'customerId' => ['nullable'],
            'customerIds' => ['nullable'],

            'companyId' => ['nullable'],
            'companyIds' => ['nullable'],

            'tripType' => ['nullable'],
            'vehicleArrangement' => ['nullable'],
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

                'expenseHeadIds' => $request->query(
                    'expenseHeadIds',
                    $request->query('expenseHeadId', $request->query('headIds', $request->query('headId')))
                ),

                'driverIds' => $request->query('driverIds', $request->query('driverId')),
                'vehicleIds' => $request->query('vehicleIds', $request->query('vehicleId')),

                'vendorIds' => $request->query('vendorIds', $request->query('vendorId')),
                'customerIds' => $request->query('customerIds', $request->query('customerId')),
                'companyIds' => $request->query('companyIds', $request->query('companyId')),

                'tripType' => $request->query('tripType'),
                'vehicleArrangement' => $request->query('vehicleArrangement'),
                'search' => $request->query('search'),
            ];

            return response()->json(
                $service->report($filters)
            );

        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Trip expense bill report failed.', 500);
        }
    }
}
