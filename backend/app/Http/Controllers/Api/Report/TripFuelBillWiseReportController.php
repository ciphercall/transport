<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TripFuelBillReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class TripFuelBillWiseReportController extends Controller
{
    public function index(Request $request, TripFuelBillReportService $service)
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

            'companyId' => ['nullable'],
            'companyIds' => ['nullable'],

            'vendorId' => ['nullable'],
            'vendorIds' => ['nullable'],

            'customerId' => ['nullable'],
            'customerIds' => ['nullable'],

            // Outside fuel: fuelId/fuelIds = trip_fuel_details.fuel_id
            'fuelId'  => ['nullable'],
            'fuelIds' => ['nullable'],

            // Inside fuel: productId/productIds = t_fuel_issues.product_id
            'productId'  => ['nullable'],
            'productIds' => ['nullable'],

            // Only inside fuel station filter
            'stationId'  => ['nullable'],
            'stationIds' => ['nullable'],

            // all / inside_fuel / outside_fuel
            'fuelType' => ['nullable', 'string'],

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
                'endDate'   => $request->query('endDate') ?: $request->query('toDate'),

                'tripIds' => $request->query('tripIds', $request->query('tripId')),
                'vehicleIds' => $request->query('vehicleIds', $request->query('vehicleId')),
                'driverIds' => $request->query('driverIds', $request->query('driverId')),

                'companyIds' => $request->query('companyIds', $request->query('companyId')),
                'vendorIds' => $request->query('vendorIds', $request->query('vendorId')),
                'customerIds' => $request->query('customerIds', $request->query('customerId')),

                // Outside fuel filter
                'fuelIds' => $request->query('fuelIds', $request->query('fuelId')),

                // Inside fuel product filter
                'productIds' => $request->query('productIds', $request->query('productId')),

                // Inside fuel station filter
                'stationIds' => $request->query('stationIds', $request->query('stationId')),

                'fuelType' => $request->query('fuelType', 'all'),

                'tripType' => $request->query('tripType'),
                'vehicleArrangement' => $request->query('vehicleArrangement'),
                'search' => $request->query('search'),
            ];

            return response()->json(
                $service->report($filters)
            );
        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Trip fuel report failed.', 500);
        }
    }
}