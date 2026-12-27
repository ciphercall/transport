<?php

namespace App\Http\Controllers\Api\Report;

use App\Http\Controllers\Controller;
use App\Services\Transport\AccountsDashboardReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AccountsDashboardReportController extends Controller
{
    public function index(Request $request, AccountsDashboardReportService $service)
    {
        $validator = Validator::make($request->all(), [
            'startDate'   => ['nullable', 'date'],
            'endDate'     => ['nullable', 'date', 'after_or_equal:startDate'],

            'companyId'   => ['nullable', 'integer'],
            'sectorId'    => ['nullable', 'integer'],

            'dealerGroup' => ['nullable', 'string'], // Customer/Supplier/Transporter/Service
            'dealerId'    => ['nullable', 'integer'],
            'ledgerId'    => ['nullable', 'integer'],

            'status'      => ['nullable', 'string'],
            'limit'       => ['nullable', 'integer', 'min:1', 'max:500'],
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
            'message' => 'Accounts dashboard report loaded successfully.',
            'data' => $data,
        ]);
    }
}