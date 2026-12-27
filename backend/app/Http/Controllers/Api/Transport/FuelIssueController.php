<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Resources\Transport\FuelIssueResource;
use App\Models\FuelIssue;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\Transport\FuelIssueLastFiveResource;
use Illuminate\Support\Facades\Validator;
use App\Models\TVehicle;
use App\Services\Transport\VehicleLedgerSyncService;
use App\Models\TripFuelDetail;
use App\Models\AccountLedgerName;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use App\Services\Transport\FuelIssueTripOdometerService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FuelIssueController extends Controller
{


    public function index000(Request $r)
    {
        $startDate = $r->startDate ?? now()->subYear()->format('Y-m-d');
        $endDate   = $r->endDate ?? now()->format('Y-m-d');

        /*
    |--------------------------------------------------------------------------
    | Base Query - common filter without status
    |--------------------------------------------------------------------------
    */
        $baseQuery = FuelIssue::query();

        /*
    |--------------------------------------------------------------------------
    | Single / Multi Filter
    |--------------------------------------------------------------------------
    */
        $multiFilters = [
            'product_id' => 'product_id',
            'station_id' => 'station_id',
            'trip_id'    => 'trip_id',
            'vehicle_id' => 'vehicle_id',
        ];

        foreach ($multiFilters as $requestKey => $column) {
            if ($r->filled($requestKey)) {
                $value = $r->input($requestKey);

                $ids = is_array($value)
                    ? $value
                    : explode(',', $value);

                $ids = array_filter(array_map('trim', $ids));

                $baseQuery->whereIn($column, $ids);
            }
        }

        if ($r->driver_id) {
            $baseQuery->where('driver_id', $r->driver_id);
        }

        if ($startDate && $endDate) {
            $baseQuery->whereBetween('issue_date', [$startDate, $endDate]);
        }

        /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise
    |--------------------------------------------------------------------------
    */
        $statusCounts = (clone $baseQuery)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $totalStatus = [
            'all'      => array_sum($statusCounts),
            'pending'  => (int) ($statusCounts['pending'] ?? 0),
            'approved' => (int) ($statusCounts['approved'] ?? 0),
            'declined' => (int) ($statusCounts['declined'] ?? 0),
            'valid'    => (int) ($statusCounts['valid'] ?? 0),
        ];

        /*
    |--------------------------------------------------------------------------
    | Main Data Query - status filter apply
    |--------------------------------------------------------------------------
    */
        $q = clone $baseQuery;

        if ($r->status) {
            $q->where('status', $r->status);
        }

        $limit = $r->limit ?? 50;

        $incomes = $q->latest('id')->paginate($limit);

        return FuelIssueResource::collection($incomes)->additional([
            'meta' => [
                'total'        => $incomes->total(),
                'current_page' => $incomes->currentPage(),
                'last_page'    => $incomes->lastPage(),
                'per_page'     => $incomes->perPage(),

                'totalStatus'  => $totalStatus,
            ],
        ]);
    }

    public function index(Request $r)
    {
        $startDate = $r->startDate ?? now()->subYear()->format('Y-m-d');
        $endDate   = $r->endDate ?? now()->format('Y-m-d');

        /*
    |--------------------------------------------------------------------------
    | Base Query - common filter without status
    |--------------------------------------------------------------------------
    */
        $baseQuery = FuelIssue::query();

        /*
    |--------------------------------------------------------------------------
    | Single / Multi Filter
    */
        $multiFilters = [
            'product_id' => 'product_id',
            'station_id' => 'station_id',
            'trip_id'    => 'trip_id',
            'vehicle_id' => 'vehicle_id',
            'driver_id'  => 'driver_id',
        ];

        foreach ($multiFilters as $requestKey => $column) {
            if ($r->filled($requestKey)) {
                $value = $r->input($requestKey);

                $ids = is_array($value)
                    ? $value
                    : explode(',', $value);

                $ids = array_filter(array_map('trim', $ids), function ($id) {
                    return $id !== '' && strtolower($id) !== 'all';
                });

                if (!empty($ids)) {
                    $baseQuery->whereIn($column, $ids);
                }
            }
        }

        /*
    |--------------------------------------------------------------------------
    | Date Filter
    |--------------------------------------------------------------------------
    */
        if ($startDate && $endDate) {
            $baseQuery->whereBetween('issue_date', [$startDate, $endDate]);
        }

        /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise without status filter
    |--------------------------------------------------------------------------
    */
        $statusCounts = (clone $baseQuery)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $totalStatus = [
            'all'      => array_sum($statusCounts),
            'pending'  => (int) ($statusCounts['pending'] ?? 0),
            'approved' => (int) ($statusCounts['approved'] ?? 0),
            'declined' => (int) ($statusCounts['declined'] ?? 0),
            'valid'    => (int) ($statusCounts['valid'] ?? 0),
        ];

        /*
    |--------------------------------------------------------------------------
    | Total Quantity & Total Cost
    |--------------------------------------------------------------------------
    */
        $totalSummary = (clone $baseQuery)
            ->selectRaw('
            COALESCE(SUM(quantity), 0) as total_qty,
            COALESCE(SUM(total_cost), 0) as total_cost_sum
        ')
            ->first();

        /*
    |--------------------------------------------------------------------------
    | Main Data Query - status filter apply
    |--------------------------------------------------------------------------
    */
        $q = clone $baseQuery;

        if ($r->filled('status')) {
            $q->where('status', $r->status);
        }

        /*
    |--------------------------------------------------------------------------
    | Pagination
    |--------------------------------------------------------------------------
    */
        $limit = $r->limit ?? 50;

        $incomes = $q->latest('id')->paginate($limit);

        return FuelIssueResource::collection($incomes)->additional([
            'meta' => [
                'total'        => $incomes->total(),
                'current_page' => $incomes->currentPage(),
                'last_page'    => $incomes->lastPage(),
                'per_page'     => $incomes->perPage(),

                'totalStatus'  => $totalStatus,
                'totalQty'     => (float) ($totalSummary->total_qty ?? 0),
                'totalCost'    => (float) ($totalSummary->total_cost_sum ?? 0),
            ],
        ]);
    }

    public function store000(Request $r)
    {
        DB::beginTransaction();
        try {
            $r->merge(['cr_by' => auth()->user()->id]);
            $row = FuelIssue::create($r->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new FuelIssueResource($row)]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }


    public function store(Request $r)
    {
        DB::beginTransaction();

        try {
            /*
        |---------------------------------------------------------------------------------=
        | Validation: Trip Return Full already valid --> same trip/vehicle fuel not created
        |----------------------------------------------------------------------------------
        */
            $tripId    = $r->input('trip_id');
            $vehicleId = $r->input('vehicle_id');

            if ($tripId && $vehicleId) {
                $hasTripReturnFull = FuelIssue::where('trip_id', $tripId)
                    ->where('vehicle_id', $vehicleId)
                    ->where('status', 'valid')
                    ->whereRaw("
                    LOWER(REPLACE(REPLACE(issue_type, ' ', '_'), '-', '_')) = ?
                ", ['trip_return_full'])
                    ->exists();

                if ($hasTripReturnFull) {
                    DB::rollBack();

                    return response()->json([
                        'success' => false,
                        'message' => 'This trip already has a valid Trip Return Full fuel issue. You cannot create new fuel for this trip.',
                    ], 422);
                }
            }

            $r->merge(['cr_by' => auth()->user()->id]);

            $row = FuelIssue::create($r->all());

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => new FuelIssueResource($row)
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }


    public function show($id)
    {
        $row = FuelIssue::findOrFail($id);
        return new FuelIssueResource($row);
    }


    public function update000(Request $r, $id)
    {
        DB::beginTransaction();
        try {
            $row = FuelIssue::findOrFail($id);
            $r->merge(['app_by' => auth()->user()->id]);
            $row->update($r->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new FuelIssueResource($row)]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function update(Request $r, $id)
    {
        DB::beginTransaction();

        try {
            $row = FuelIssue::where('id', $id)
                ->lockForUpdate()
                ->firstOrFail();

            // Only pending data can be edited
            if (strtolower((string) $row->status) !== 'pending') {
                DB::rollBack();

                return response()->json([
                    'success' => false,
                    'message' => 'This fuel issue is already valid. You cannot update it anymore.',
                ], 422);
            }

            // Normal update API will never change status
            // Status change must be done only from updateStatus()
            $data = $r->except(['status']);

            $row->update($data);

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => new FuelIssueResource($row->fresh())
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }




    public function updateStatus0000(
        Request $r,
        $id,
        FuelIssueTripOdometerService $odometerService
    ) {
        try {
            $r->validate([
                'status' => 'required|string|in:pending,valid,expired,unknown',
            ]);

            $row = DB::transaction(function () use ($r, $id, $odometerService) {

                $row = FuelIssue::where('id', $id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $oldStatus = strtolower((string) $row->status);
                $newStatus = strtolower((string) $r->status);

                /*
            |--------------------------------------------------------------------------
            | Valid status not change
            |--------------------------------------------------------------------------
            */
                if ($oldStatus === 'valid') {
                    throw ValidationException::withMessages([
                        'status' => 'This fuel issue is already valid. You cannot change status anymore.',
                    ]);
                }

                /*
            |--------------------------------------------------------------------------
            | Same status 2nd time not updated
            |--------------------------------------------------------------------------
            */
                if ($oldStatus === $newStatus) {
                    throw ValidationException::withMessages([
                        'status' => "This fuel issue is already {$newStatus}. Please select another status.",
                    ]);
                }

                /*
            |--------------------------------------------------------------------------
            | Allowed status flow
            |--------------------------------------------------------------------------
            | pending -> valid / expired / unknown allowed
            | unknown -> valid allowed
            | valid -> no change allowed
            */
                if ($newStatus === 'pending') {
                    throw ValidationException::withMessages([
                        'status' => 'Status cannot be changed to pending again.',
                    ]);
                }

                if ($oldStatus === 'pending') {
                } elseif ($oldStatus === 'unknown' && $newStatus === 'valid') {
                } else {
                    throw ValidationException::withMessages([
                        'status' => "Invalid status change from {$oldStatus} to {$newStatus}.",
                    ]);
                }

                $row->status = $newStatus; // valid / expired / unknown
                $row->app_by = auth()->id();
                $row->save();

                //trip odometerEnd value related
                if ($newStatus === 'valid') {
                    $odometerService->syncTripReturnFullOdometer($row->fresh());
                }

                return $row->fresh();
            });

            return response()->json([
                'message' => 'Status updated successfully',
                'data'    => new FuelIssueResource($row)
            ], 200);
        } catch (ValidationException $e) {
            return response()->json([
                'status'  => 'error',
                'message' => collect($e->errors())->flatten()->first(),
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function updateStatus(
        Request $r,
        $id,
        FuelIssueTripOdometerService $odometerService
    ) {
        try {
            $r->validate([
                'status' => 'required|string|in:pending,valid,expired,unknown',
            ]);

            $row = DB::transaction(function () use ($r, $id, $odometerService) {

                $row = FuelIssue::where('id', $id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $oldStatus = strtolower((string) $row->status);
                $newStatus = strtolower((string) $r->status);

                /*
            |--------------------------------------------------------------------------
            | Valid status not change
            |--------------------------------------------------------------------------
            */
                if ($oldStatus === 'valid') {
                    throw ValidationException::withMessages([
                        'status' => 'This fuel issue is already valid. You cannot change status anymore.',
                    ]);
                }

                /*
            |--------------------------------------------------------------------------
            | Same status 2nd time not updated
            |--------------------------------------------------------------------------
            */
                if ($oldStatus === $newStatus) {
                    throw ValidationException::withMessages([
                        'status' => "This fuel issue is already {$newStatus}. Please select another status.",
                    ]);
                }

                /*
            |--------------------------------------------------------------------------
            | Allowed status flow
            |--------------------------------------------------------------------------
            | pending -> valid / expired / unknown allowed
            | unknown -> valid allowed
            | valid -> no change allowed
            */
                if ($newStatus === 'pending') {
                    throw ValidationException::withMessages([
                        'status' => 'Status cannot be changed to pending again.',
                    ]);
                }

                if ($oldStatus === 'pending') {
                } elseif ($oldStatus === 'unknown' && $newStatus === 'valid') {
                } else {
                    throw ValidationException::withMessages([
                        'status' => "Invalid status change from {$oldStatus} to {$newStatus}.",
                    ]);
                }

                $row->status = $newStatus; // valid / expired / unknown
                $row->app_by = auth()->id();
                $row->save();

                //trip odometerEnd value related
                if ($newStatus === 'valid') {
                    $odometerService->syncTripReturnFullOdometer($row->fresh());
                }

                return $row->fresh();
            });

            $integrationResult = null;

            if (strtolower((string) $row->status) === 'valid') {
                $integrationResult = $this->sendValidFuelIssue($row);
            }

            // The status change itself succeeded, but a downstream integration
            // failing is not a plain success: report it as a partial failure so
            // the UI does not toast "updated" while the fuel issue was dropped.
            if ($integrationResult && ($integrationResult['success'] ?? false) === false) {
                return \App\Support\ApiError::partial(
                    [[
                        'code' => 'FUEL_ISSUE_INTEGRATION_FAILED',
                        'message' => $integrationResult['message'] ?? 'The status was saved, but the fuel issue could not be sent to stock.',
                    ]],
                    'Status updated, but the fuel issue integration failed.'
                );
            }

            return response()->json([
                'success' => true,
                'message' => $integrationResult
                    ? 'Status updated successfully and Fuel Issue sent successfully.'
                    : 'Status updated successfully',

                'data' => new FuelIssueResource($row),

                'integration' => $integrationResult,
            ], 200);

            // return response()->json([
            //     'message' => 'Status updated successfully',
            //     'data'    => new FuelIssueResource($row)
            // ], 200);

        } catch (ValidationException $e) {
            return response()->json([
                'status'  => 'error',
                'message' => collect($e->errors())->flatten()->first(),
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    /////
    private function sendValidFuelIssue00000000000(FuelIssue $row)
    {
        try {

            /*
            |--------------------------------------------------------------------------
            | SCM Vehicle Stock Issue Payload
            |--------------------------------------------------------------------------
            |
            | API expects:
            | vehicleName       = required
            | quantity          = required
            | driverName        = optional
            | mechanicName      = optional
            | odometer          = optional integer
            | issueDate         = optional
            | remarks           = optional
            | externalReference = optional unique reference
            |
            */

            $payload = [

                'vehicleName' => (string) $row->vehicle_id,

                /*
                |--------------------------------------------------------------------------
                | Quantity
                |--------------------------------------------------------------------------
                */
                'quantity' => (float) $row->quantity,

                /*
                |--------------------------------------------------------------------------
                | Driver
                |--------------------------------------------------------------------------
                */
                'driverName' => $row->driver_id
                    ? (string) $row->driver_id
                    : null,

                /*
                |--------------------------------------------------------------------------
                | Odometer
                |--------------------------------------------------------------------------
                | SCM API integer
                |
                | Transport DB:
                | 46353.00
                |
                | SCM:
                | 46353
                */
                'odometer' => $row->odometer !== null
                    ? (int) round((float) $row->odometer)
                    : null,

                /*
                |--------------------------------------------------------------------------
                | Issue Date
                |--------------------------------------------------------------------------
                */
                'issueDate' => $row->issue_date,

                /*
                |--------------------------------------------------------------------------
                | Remarks
                |--------------------------------------------------------------------------
                */
                'remarks' => $row->remarks,

                /*
                |--------------------------------------------------------------------------
                | Unique Reference
                |--------------------------------------------------------------------------
                */
                'externalReference' => $row->issue_voucher,
            ];


            /*
            |--------------------------------------------------------------------------
            | Remove Null Values
            |--------------------------------------------------------------------------
            */

            $payload = array_filter(
                $payload,
                fn($value) => $value !== null && $value !== ''
            );


            /*
            |--------------------------------------------------------------------------
            | Log Request
            |--------------------------------------------------------------------------
            */

            Log::info('Sending Vehicle Stock Issue Integration', [

                'fuel_issue_id' => $row->id,

                'issue_voucher' => $row->issue_voucher,

                'payload' => $payload,
            ]);


            /*
            |--------------------------------------------------------------------------
            | Send To SCM
            |--------------------------------------------------------------------------
            */

            $response = Http::acceptJson()
                ->asJson()
                ->timeout(30)
                ->post(
                    'https://scm.ciphercall.dev/api/v2/integration/transport/vehicle-stock-issue',
                    $payload
                );


            /*
            |--------------------------------------------------------------------------
            | Failed Response
            |--------------------------------------------------------------------------
            */

            if (!$response->successful()) {

                $responseData = $response->json();

                if (!$responseData) {
                    $responseData = $response->body();
                }


                Log::error('Vehicle Stock Issue Integration Failed', [

                    'fuel_issue_id' => $row->id,

                    'issue_voucher' => $row->issue_voucher,

                    'status_code' => $response->status(),

                    'payload' => $payload,

                    'response' => $responseData,
                ]);


                return [

                    'success' => false,

                    'message' => is_array($responseData)
                        ? (
                            $responseData['message']
                            ?? 'Vehicle Stock Issue integration failed.'
                        )
                        : 'Vehicle Stock Issue integration failed.',

                    'status_code' => $response->status(),

                    'errors' => is_array($responseData)
                        ? ($responseData['errors'] ?? null)
                        : null,

                    'response' => $responseData,
                ];
            }


            /*
            |--------------------------------------------------------------------------
            | Success
            |--------------------------------------------------------------------------
            */

            Log::info('Vehicle Stock Issue Integration Success', [

                'fuel_issue_id' => $row->id,

                'issue_voucher' => $row->issue_voucher,

                'payload' => $payload,

                'response' => $response->json(),
            ]);


            return [

                'success' => true,

                'message' => 'Fuel issue successfully posted to SCM vehicle stock issue.',

                'response' => $response->json(),
            ];
        } catch (\Throwable $e) {

            Log::error('Vehicle Stock Issue Integration Exception', [

                'fuel_issue_id' => $row->id,

                'issue_voucher' => $row->issue_voucher,

                'error' => $e->getMessage(),
            ]);


            return [

                'success' => false,

                'message' => 'Vehicle Stock Issue integration connection failed.',

                'error' => $e->getMessage(),
            ];
        }
    }
    /////


    /////2

private function sendValidFuelIssue(FuelIssue $row)
{
    try {

        /*
        |--------------------------------------------------------------------------
        | 1. Dynamic Sector / Station
        |--------------------------------------------------------------------------
        | Transport station_id and SCM sector_id can be different.
        | Therefore send the selected station NAME.
        |--------------------------------------------------------------------------
        */

        $row->loadMissing('sector');

        $sectorName = trim((string) (
            $row->sector?->name ?? ''
        ));

        // Canonical HRM sector code; sent additively while SCM still matches by name.
        $sectorCode = (int) ($row->sector?->sectorCode ?? 0);

        if ($sectorName === '') {

            Log::error('Fuel Issue SCM Sector Not Found', [
                'fuel_issue_id' => $row->id,
                'station_id' => $row->station_id,
                'issue_voucher' => $row->issue_voucher,
            ]);

            return [
                'success' => false,
                'message' => 'Selected fuel issue station not found.',
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 2. SCM Vehicle Stock Issue Payload
        |--------------------------------------------------------------------------
        | Dynamic sector is included.
        | Existing fields and mappings are unchanged.
        |--------------------------------------------------------------------------
        */

        $payload = [

            // Dynamic sector name
            'sector' => $sectorName,

            // Canonical sector code (omitted when the sector has not been synced yet)
            'sectorCode' => $sectorCode > 0 ? $sectorCode : null,

            // Existing vehicle mapping
            'vehicleName' => (string) $row->vehicle_id,

            // Quantity
            'quantity' => (float) $row->quantity,

            // Driver
            'driverName' => $row->driver_id
                ? (string) $row->driver_id
                : null,

            // Odometer
            'odometer' => $row->odometer !== null
                ? (int) round((float) $row->odometer)
                : null,

            // Issue date
            'issueDate' => $row->issue_date,

            // Remarks
            'remarks' => $row->remarks,

            // Unique integration reference
            'externalReference' => $row->issue_voucher,
        ];

        /*
        |--------------------------------------------------------------------------
        | 3. Remove Null / Empty Values
        |--------------------------------------------------------------------------
        */

        $payload = array_filter(
            $payload,
            fn ($value) => $value !== null && $value !== ''
        );

        /*
        |--------------------------------------------------------------------------
        | 4. Log Outgoing Request
        |--------------------------------------------------------------------------
        */

        Log::info('Sending Vehicle Stock Issue Integration', [
            'fuel_issue_id' => $row->id,
            'issue_voucher' => $row->issue_voucher,
            'station_id' => $row->station_id,
            'sector_name' => $sectorName,
            'sector_code' => $sectorCode > 0 ? $sectorCode : null,
            'payload' => $payload,
        ]);

        /*
        |--------------------------------------------------------------------------
        | 5. Send To SCM
        |--------------------------------------------------------------------------
        */

        $response = Http::acceptJson()
            ->asJson()
            ->timeout(30)
            ->post(
                'https://scm.ciphercall.dev/api/v2/integration/transport/vehicle-stock-issue',
                $payload
            );

        $responseData = $response->json();

        /*
        |--------------------------------------------------------------------------
        | 6. HTTP Failure
        |--------------------------------------------------------------------------
        */

        if (!$response->successful()) {

            $errorData = is_array($responseData)
                ? $responseData
                : $response->body();

            Log::error('Vehicle Stock Issue Integration Failed', [
                'fuel_issue_id' => $row->id,
                'issue_voucher' => $row->issue_voucher,
                'sector_name' => $sectorName,
                'sector_code' => $sectorCode > 0 ? $sectorCode : null,
                'status_code' => $response->status(),
                'payload' => $payload,
                'response' => $errorData,
            ]);

            return [
                'success' => false,

                'message' => is_array($errorData)
                    ? ($errorData['message']
                        ?? 'Vehicle Stock Issue integration failed.')
                    : 'Vehicle Stock Issue integration failed.',

                'status_code' => $response->status(),

                'errors' => is_array($errorData)
                    ? ($errorData['errors'] ?? null)
                    : null,

                'response' => $errorData,
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 7. Validate SCM Success Response
        |--------------------------------------------------------------------------
        */

        if (!is_array($responseData) ||
            ($responseData['success'] ?? false) !== true) {

            Log::error('SCM returned invalid success response', [
                'fuel_issue_id' => $row->id,
                'issue_voucher' => $row->issue_voucher,
                'response' => $responseData,
            ]);

            return [
                'success' => false,
                'message' => 'SCM did not confirm a successful fuel issue.',
                'response' => $responseData,
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 8. Verify Returned Sector
        |--------------------------------------------------------------------------
        | Prevent reporting success when SCM used a different station.
        |--------------------------------------------------------------------------
        */

        $responseSectorName = trim((string) (
            $responseData['data']['sector']['name'] ?? ''
        ));

        $normalizeSector = function ($name) {
            return mb_strtolower(trim((string) $name));
        };

        if (
            $responseSectorName === '' ||
            $normalizeSector($responseSectorName) !==
            $normalizeSector($sectorName)
        ) {

            Log::critical('SCM Fuel Issue Sector Mismatch', [
                'fuel_issue_id' => $row->id,
                'issue_voucher' => $row->issue_voucher,
                'expected_sector' => $sectorName,
                'actual_sector' => $responseSectorName,
                'payload' => $payload,
                'response' => $responseData,
            ]);

            return [
                'success' => false,

                'message' =>
                    'SCM sector mismatch. Fuel may have been issued '
                    . 'from the wrong sector. Manual reconciliation required.',

                'expected_sector' => $sectorName,
                'actual_sector' => $responseSectorName,

                'response' => $responseData,
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 9. Integration Success
        |--------------------------------------------------------------------------
        */

        Log::info('Vehicle Stock Issue Integration Success', [
            'fuel_issue_id' => $row->id,
            'issue_voucher' => $row->issue_voucher,
            'sector_name' => $sectorName,
            'sector_code' => $sectorCode > 0 ? $sectorCode : null,
            'payload' => $payload,
            'response' => $responseData,
        ]);

        return [
            'success' => true,

            'message' =>
                'Fuel issue successfully posted to SCM vehicle stock issue.',

            'sector' => [
                'name' => $responseSectorName,
            ],

            'response' => $responseData,
        ];

    } catch (\Throwable $e) {

        /*
        |--------------------------------------------------------------------------
        | 10. Integration Exception
        |--------------------------------------------------------------------------
        */

        Log::error('Vehicle Stock Issue Integration Exception', [
            'fuel_issue_id' => $row->id,
            'issue_voucher' => $row->issue_voucher,
            'station_id' => $row->station_id,
            'error' => $e->getMessage(),
        ]);

        return [
            'success' => false,
            'message' =>
                'Vehicle Stock Issue integration connection failed.',
            'error' => $e->getMessage(),
        ];
    }
}

    /////2


    // public function updateStatusStocksWith(Request $r, $id)
    // {
    //     DB::beginTransaction();

    //     try {
    //         $r->validate([
    //             'status' => 'required|in:pending,valid,expired,unknown',
    //         ]);

    //         $newStatus = strtolower(trim($r->status));

    //         $row = FuelIssue::lockForUpdate()->findOrFail($id);
    //         $oldStatus = strtolower(trim((string) $row->status));

    //         $stock = DB::table('feed_stocks')
    //             ->where('productId', $row->product_id)
    //             ->where('sectorId', $row->station_id)
    //             ->lockForUpdate()
    //             ->first();

    //         if (!$stock) {
    //             DB::rollBack();
    //             return response()->json([
    //                 'success' => false,
    //                 'message' => 'Feed stock not found for this product and sector.'
    //             ], 404);
    //         }

    //         $issueQty = (float) ($row->quantity ?? 0);
    //         $currentClosing = (float) ($stock->closing ?? 0);
    //         $currentIssueQty = (float) ($stock->issueQty ?? 0);

    //         // pending/expired/unknown -> valid
    //         if ($oldStatus !== 'valid' && $newStatus === 'valid') {

    //             if ($currentClosing < $issueQty) {
    //                 DB::rollBack();
    //                 return response()->json([
    //                     'success' => false,
    //                     'message' => 'Insufficient stock. Closing stock is lower than issue quantity.'
    //                 ], 422);
    //             }

    //             $newClosing = $currentClosing - $issueQty;
    //             $newIssueQty = $currentIssueQty + $issueQty;

    //             DB::table('feed_stocks')
    //                 ->where('id', $stock->id)
    //                 ->update([
    //                     'closing'    => $newClosing,
    //                     'issueQty'   => $newIssueQty,
    //                     'trDate'     => $row->issue_date ?? now()->toDateString(),
    //                     'updated_at' => now(),
    //                 ]);

    //             $ledger = DB::table('feed_production_ledgers')
    //                 ->where('transactionId', $row->id)
    //                 ->where('trType', 'fuel_issue')
    //                 ->where('productId', $row->product_id)
    //                 ->where('sectorId', $row->station_id)
    //                 ->first();

    //             $ledgerData = [
    //                 'sectorId'        => $row->station_id,
    //                 'productId'       => $row->product_id,
    //                 'transactionId'   => $row->id,
    //                 'trType'           => 'fuel_issue',
    //                 'date'            => $row->issue_date ?? now()->toDateString(),
    //                 'qty'             => $issueQty,
    //                 'lockQty'         => (float) ($stock->lockQty ?? 0),
    //                 'closingBalance'  => $newClosing,
    //                 'remarks'         => $row->remarks,
    //                 'appBy'           => auth()->id(),
    //                 'status'          => 'valid',
    //                 'receiveQty'      => 0,
    //                 'issueQty'        => $issueQty,
    //                 'unitCost'        => $row->unit_price ?? $stock->unitCost ?? 0,
    //                 'batchNo'         => $stock->batchNo ?? null,
    //                 'expDate'         => $stock->expDate ?? null,
    //                 'categoryId'      => $stock->categoryId ?? null,
    //                 'subCategoryId'   => $stock->subCategoryId ?? null,
    //                 'childCategoryId' => $stock->childCategoryId ?? null,
    //                 'updated_at'      => now(),
    //             ];

    //             if ($ledger) {
    //                 DB::table('feed_production_ledgers')
    //                     ->where('id', $ledger->id)
    //                     ->update($ledgerData);
    //             } else {
    //                 $ledgerData['created_at'] = now();
    //                 DB::table('feed_production_ledgers')->insert($ledgerData);
    //             }
    //         }

    //         // valid -> pending/declined
    //         if ($oldStatus === 'valid' && $newStatus !== 'valid') {

    //             $newClosing = $currentClosing + $issueQty;
    //             $newIssueQty = max(0, $currentIssueQty - $issueQty);

    //             DB::table('feed_stocks')
    //                 ->where('id', $stock->id)
    //                 ->update([
    //                     'closing'    => $newClosing,
    //                     'issueQty'   => $newIssueQty,
    //                     'trDate'     => $row->issue_date ?? now()->toDateString(),
    //                     'updated_at' => now(),
    //                 ]);

    //             DB::table('feed_production_ledgers')
    //                 ->where('transactionId', $row->id)
    //                 ->where('trType', 'fuel_issue')
    //                 ->where('productId', $row->product_id)
    //                 ->where('sectorId', $row->station_id)
    //                 ->delete();
    //         }

    //         $row->status = $newStatus;
    //         $row->app_by = auth()->id();
    //         $row->save();

    //         DB::commit();

    //         return response()->json([
    //             'success' => true,
    //             'message' => 'Fuel issue status updated successfully',
    //             'data' => new FuelIssueResource($row->fresh())
    //         ]);
    //     } catch (\Throwable $e) {
    //         DB::rollBack();

    //         return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    //     }
    // }


    // public function updateStatus(Request $r, $id, VehicleLedgerSyncService $vehicleLedgerSync)
    // {
    //     DB::beginTransaction();

    //     try {
    //         $row = FuelIssue::lockForUpdate()->findOrFail($id);

    //         $row->status = strtolower((string) ($r->status ?? 'valid'));
    //         $row->app_by = auth()->id();
    //         $row->save();

    //         $vehicle = TVehicle::lockForUpdate()->find($row->vehicle_id);

    //         if ($vehicle && in_array(strtolower((string) $vehicle->status), ['active', 'maintenance'], true)) {
    //             $vehicleLedgerSync->syncVehicleLedgerCost($vehicle);
    //         }

    //         DB::commit();

    //         return response()->json([
    //             'message' => 'Status updated successfully',
    //             'data'    => new FuelIssueResource($row->fresh())
    //         ]);

    //     } catch (\Throwable $e) {
    //         DB::rollBack();

    //         return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Status update failed', 500);
    //     }
    // }




    public function destroy($id)
    {
        $row = FuelIssue::find($id);
        if (!$row) {
            return response()->json(['message' => 'FuelIssue not found'], 404);
        }
        $row->delete();
        return response()->json([
            'message' => 'FuelIssue deleted successfully',
        ], 200);
    }


    public function lastFiveByVehicle(Request $r)
    {
        $v = Validator::make($r->all(), [
            'vehicle_id' => 'required|integer|exists:t_vehicles,id',
        ]);

        if ($v->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors'  => $v->errors(),
            ], 422);
        }

        $vehicleId = (int) $r->vehicle_id;

        $rows = FuelIssue::query()
            ->where('vehicle_id', $vehicleId)
            ->where('status', 'valid')
            ->with([
                'sector:id,name',
                'fuel:id,fuel_name',
                'vehicle:id,tVehicleNo',
            ])
            ->select([
                'id',
                'station_id',
                'vehicle_id',
                'fuel_name',
                'issue_date',
                'quantity',
                'unit_price',
                'total_cost',
                'odometer',
                'issue_type',
                'remarks',
                'status',
                'created_at',
            ])
            ->orderByDesc('issue_date')
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Last 10 valid fuel issues (vehicle wise)',
            'data'    => FuelIssueLastFiveResource::collection($rows),
        ], 200);
    }
}
