<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Services\Transport\FuelIssueReportService;
use Illuminate\Http\Request;

class FuelIssueReportController extends Controller
{
    public function index(Request $request, FuelIssueReportService $service)
    {
        $validated = $request->validate([
            'startDate'   => 'nullable|date',
            'endDate'     => 'nullable|date|after_or_equal:startDate',

            'product_id'  => 'nullable',
            'station_id'  => 'nullable',
            'trip_id'     => 'nullable',
            'vehicle_id'  => 'nullable',
            'driver_id'   => 'nullable',

            // multi/global search
            'search'      => 'nullable|string|max:150',
            'q'           => 'nullable|string|max:150',

            // auto, vehicle, product, station, driver, trip, date, fuel, issue_type
            'group_by'    => 'nullable|string|max:50',

            // report safety limit
            'limit'       => 'nullable|integer|min:1|max:5000',
        ]);

        $data = $service->report($validated);

        return response()->json([
            'success' => true,
            'message' => 'Fuel issue report loaded successfully',
            'data'    => $data,
        ], 200);
    }
}
