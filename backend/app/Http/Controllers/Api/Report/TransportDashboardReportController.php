<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\TransportDashboardReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TransportDashboardReportController extends Controller
{
    public function index(Request $request, TransportDashboardReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate' => ['nullable', 'date'],
            'endDate'   => ['nullable', 'date', 'after_or_equal:startDate'],

            'companyId' => ['nullable', 'integer'],
            'sectorId'  => ['nullable', 'integer'],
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
            'message' => 'Transport dashboard report loaded successfully',
            'data' => [
                $data
            ],
        ]);
    }
}
