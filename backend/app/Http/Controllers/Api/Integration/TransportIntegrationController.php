<?php

namespace App\Http\Controllers\Api\Integration;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TransportIntegrationController extends Controller
{
    public function getSectorStock(Request $request)
    {
        $request->validate([
            'sector' => 'required|string|max:255',
        ]);

        try {
            $sector = trim($request->sector);

            $response = Http::acceptJson()
                ->timeout(20)
                ->retry(2, 500)
                ->get(
                    'https://scm.ciphercall.dev/api/v2/integration/transport/sector-stock',
                    [
                        'sector' => $sector,
                    ]
                );

            if (!$response->successful()) {
                Log::error('SCM sector stock API failed', [
                    'sector' => $sector,
                    'status' => $response->status(),
                    'response' => $response->body(),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Failed to load sector stock from SCM.',
                    'data' => null,
                ], $response->status());
            }

            return response()->json(
                $response->json(),
                200
            );
        } catch (\Throwable $e) {

            Log::error('SCM sector stock exception', [
                'message' => $e->getMessage(),
                'sector' => $request->sector,
            ]);

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Unable to connect with SCM.', 500);
        }
    }

    ///

    public function storeFuelIssue(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'company_id'    => 'nullable|integer',
            'station_id'    => 'required|integer',
            'fuel_name'     => 'nullable|integer',
            'vehicle_id'    => 'required|integer',
            'driver_id'     => 'required',
            'trip_id'       => 'nullable|integer',
            'product_id'    => 'required|integer',

            'issue_date'    => 'required|date',
            'issue_voucher' => 'required|string|max:100',

            'quantity'      => 'required|numeric',
            'unit_price'    => 'nullable|numeric',

            'odometer'      => 'nullable|numeric',
            'issue_type'    => 'nullable|string|max:100',
            'remarks'       => 'nullable|string',

            'ledger_id'     => 'nullable|integer',
            'cr_by'         => 'nullable|integer',
            'app_by'        => 'nullable|integer',

            'status'        => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        if (strtolower(trim($request->status)) !== 'valid') {
            return response()->json([
                'success' => false,
                'message' => 'Only valid fuel issue can be stored.',
            ], 422);
        }

        DB::beginTransaction();

        try {

            DB::table('t_fuel_issues')->updateOrInsert(
                [
                    'issue_voucher' => $request->issue_voucher,
                ],
                [
                    'company_id' => $request->company_id,
                    'station_id' => $request->station_id,
                    'fuel_name' => $request->fuel_name,

                    'vehicle_id' => $request->vehicle_id,
                    'driver_id' => $request->driver_id,
                    'trip_id' => $request->trip_id,

                    'product_id' => $request->product_id,

                    'issue_date' => $request->issue_date,

                    'quantity' => $request->quantity,
                    'unit_price' => $request->unit_price,

                    // total_cost generated column,
                    // database automatically calculate করবে

                    'odometer' => $request->odometer,
                    'issue_type' => $request->issue_type,
                    'remarks' => $request->remarks,

                    'ledger_id' => $request->ledger_id,

                    'cr_by' => $request->cr_by,
                    'app_by' => $request->app_by,

                    'status' => 'valid',

                    'updated_at' => now(),
                ]
            );

            DB::commit();

            $stored = DB::table('t_fuel_issues')
                ->where('issue_voucher', $request->issue_voucher)
                ->first();

            Log::info('Fuel Issue Integration Store Success', [
                'issue_voucher' => $request->issue_voucher,
                'id' => $stored?->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Fuel Issue stored successfully.',
                'data' => $stored,
            ], 200);
        } catch (\Throwable $e) {

            DB::rollBack();

            Log::error('Fuel Issue Integration Store Error', [
                'issue_voucher' => $request->issue_voucher,
                'error' => $e->getMessage(),
            ]);

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Fuel Issue could not be stored.', 500);
        }
    }
}
