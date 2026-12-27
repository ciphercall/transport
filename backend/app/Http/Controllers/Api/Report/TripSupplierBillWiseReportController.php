<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TripSupplierBillReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;

class TripSupplierBillWiseReportController extends Controller
{
    public function index(Request $request, TripSupplierBillReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate' => ['nullable', 'date', 'after_or_equal:startDate'],

            'fromDate' => ['nullable', 'date'],
            'toDate' => ['nullable', 'date', 'after_or_equal:fromDate'],

            'tripId' => ['nullable'],
            'tripIds' => ['nullable'],

            'supplierId' => ['nullable'],
            'supplierIds' => ['nullable'],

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
                'supplierIds' => $request->query('supplierIds', $request->query('supplierId')),
                'headIds' => $request->query('headIds', $request->query('headId')),
                'vehicleIds' => $request->query('vehicleIds', $request->query('vehicleId')),
                'vendorIds' => $request->query('vendorIds', $request->query('vendorId')),
                'companyIds' => $request->query('companyIds', $request->query('companyId')),
                'tripDepartmentIds' => $request->query('tripDepartmentIds', $request->query('tripDepartmentId')),

                'tripType' => $request->query('tripType'),
                'vehicleMode' => $request->query('vehicleMode'),
            ];

            return response()->json(
                $service->report($filters)
            );
        } catch (Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Supplier bill wise report failed.', 500);
        }
    }
}