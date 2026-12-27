<?php

namespace App\Http\Controllers\Api\Integration;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TTripResource;
use App\Models\TTrip;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TripAppController extends Controller
{

    public function getAppTripList0000(Request $request)
    {
        try {

            $query = TTrip::query()
                ->with([
                    /*
                    |--------------------------------------------------------------------------
                    | Trip Basic Relations
                    |--------------------------------------------------------------------------
                    */
                    'unit:id,name',
                    'creator:id,name',
                    'approver:id,name',

                    /*
                    |--------------------------------------------------------------------------
                    | Trip Points
                    |--------------------------------------------------------------------------
                    */
                    'points.area:id,area_name_en',

                    /*
                    |--------------------------------------------------------------------------
                    | Supplier Bills
                    |--------------------------------------------------------------------------
                    */
                    'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
                    'supplierBills.accountLedgerName:id,name',

                    /*
                    |--------------------------------------------------------------------------
                    | Income / Expense / Fuel
                    |--------------------------------------------------------------------------
                    */
                    'incomes',
                    'expenses',
                    'fuels',

                    /*
                    |--------------------------------------------------------------------------
                    | Customer Bills
                    |--------------------------------------------------------------------------
                    */
                    'customerBills.accountLedgerName:id,name',

                    /*
                    |--------------------------------------------------------------------------
                    | Trip Fuel Details
                    |--------------------------------------------------------------------------
                    */
                    'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',
                    'tripFuelDetails.driver:id,employeeId,employeeName',
                    'tripFuelDetails.accountLedgerName:id,name',
                    'tripFuelDetails.creator:id,name',
                    'tripFuelDetails.approver:id,name',
                    'tripFuelDetails.fuel:id,fuel_name',

                    /*
                    |--------------------------------------------------------------------------
                    | Customer Bill Head Totals
                    |--------------------------------------------------------------------------
                    */
                    'customerBillHeadTotals',

                    /*
                    |--------------------------------------------------------------------------
                    | Suspense
                    |--------------------------------------------------------------------------
                    */
                    'suspenseIssues.vehicle:id,tVehicleNo',
                    'suspenseIssues.employee:id,employeeId,employeeName',
                    'suspenseIssues.accountLedgerName:id,name',
                    'suspenseIssues.bank:id,name',

                    /*
                    |--------------------------------------------------------------------------
                    | Vehicle / Driver / Helper / Customer
                    |--------------------------------------------------------------------------
                    */
                    'vehicleInfo:id,tVehicleNo,numberPlate',
                    'driverInfo:id,employeeId,employeeName',
                    'helperInfo:id,employeeId,employeeName',
                    'customerInfo:id,tradeName,dealerCode,phone',

                    /*
                    |--------------------------------------------------------------------------
                    | Latest Active KMPL
                    |--------------------------------------------------------------------------
                    */
                    'kmpls' => function ($q) {
                        $q->select(
                                'id',
                                'vehicle_id',
                                'company_id',
                                'record_date',
                                'employee_id',
                                'remarks',
                                'status'
                            )
                            ->whereRaw(
                                "LOWER(COALESCE(status, '')) = ?",
                                ['active']
                            )
                            ->orderByDesc('record_date')
                            ->orderByDesc('id');
                    },

                    'kmpls.vehicle:id,tVehicleNo,numberPlate',
                    'kmpls.details:id,kmpl_set_id,fuel_type,standard_kmpl,is_active',
                ])

                /*
                |--------------------------------------------------------------------------
                | Aggregate Amounts
                |--------------------------------------------------------------------------
                */
                ->withSum(
                    'incomes as sum_income_amount',
                    'income_amount'
                )

                ->withSum(
                    'expenses as sum_expense_amount',
                    'amount'
                )

                ->withSum(
                    'supplierBills as sum_supplier_amount',
                    'amount'
                )

                ->withSum(
                    'suspenseIssues as sum_advance_amount',
                    'advance_amount'
                )

                ->withSum(
                    'customerBills as sum_customer_bill_amount',
                    'amount'
                )

                ->withSum(
                    'tripFuelDetails as sum_trip_fuel_qty',
                    'fuel_qty'
                )

                ->withSum(
                    'tripFuelDetails as sum_trip_fuel_amount',
                    'total_amount'
                )

                ->withSum([
                    'fuels as in_sum_trip_fuel_qty' => function ($q) {
                        $q->whereIn(
                            'status',
                            ['approved', 'valid']
                        );
                    }
                ], 'quantity')

                ->withSum([
                    'fuels as in_sum_trip_fuel_amount' => function ($q) {
                        $q->whereIn(
                            'status',
                            ['approved', 'valid']
                        );
                    }
                ], 'total_cost');


            /*
            |--------------------------------------------------------------------------
            | Optional Trip ID
            |--------------------------------------------------------------------------
            | specific trip:
            | ?tripId=100
            |--------------------------------------------------------------------------
            */

            if ($request->filled('tripId')) {
                $query->where('id', $request->tripId);
            }


            /*
            |--------------------------------------------------------------------------
            | Optional Vehicle
            |--------------------------------------------------------------------------
            */

            if ($request->filled('vehicleId')) {
                $query->where(
                    'vehicleId',
                    $request->vehicleId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Optional Driver
            |--------------------------------------------------------------------------
            */

            if ($request->filled('driverId')) {
                $query->where(
                    'driverId',
                    $request->driverId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Optional Customer
            |--------------------------------------------------------------------------
            */

            if ($request->filled('customerId')) {
                $query->where(
                    'customerId',
                    $request->customerId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Optional Date Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('startDate')) {
                $query->whereDate(
                    'startDateTime',
                    '>=',
                    $request->startDate
                );
            }

            if ($request->filled('endDate')) {
                $query->whereDate(
                    'startDateTime',
                    '<=',
                    $request->endDate
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Optional Status
            |--------------------------------------------------------------------------
            */

            if ($request->filled('status')) {
                $query->where(
                    'status',
                    $request->status
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Get ALL Trips - No Pagination
            |--------------------------------------------------------------------------
            */

            $trips = $query
                ->orderByDesc('id')
                ->get();


            /*
            |--------------------------------------------------------------------------
            | Trip Status Summary
            |--------------------------------------------------------------------------
            */

            $statusCounts = TTrip::select('status')
                ->selectRaw('COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status')
                ->map(fn ($total) => (int) $total)
                ->toArray();

            $totalStatus = [
                'all' => array_sum($statusCounts)
            ] + $statusCounts;


            /*
            |--------------------------------------------------------------------------
            | Trip Fuel Summary
            |--------------------------------------------------------------------------
            */

            $tripFuelQuery = DB::table('trip_fuel_details')
                ->whereNull('deleted_at');

            $tripFuelStatusCounts = (clone $tripFuelQuery)
                ->selectRaw("
                    LOWER(
                        COALESCE(status, 'pending')
                    ) as status_key,
                    COUNT(*) as total
                ")
                ->groupByRaw("
                    LOWER(
                        COALESCE(status, 'pending')
                    )
                ")
                ->pluck('total', 'status_key')
                ->map(fn ($total) => (int) $total)
                ->toArray();


            $tripFuelTotalStatus = [
                'all' => array_sum($tripFuelStatusCounts),

                'pending' =>
                    (int) ($tripFuelStatusCounts['pending'] ?? 0),

                'approved' =>
                    (int) ($tripFuelStatusCounts['approved'] ?? 0),

                'declined' =>
                    (int) ($tripFuelStatusCounts['declined'] ?? 0),

                'valid' =>
                    (int) ($tripFuelStatusCounts['valid'] ?? 0),
            ];


            $tripFuelSummary = (clone $tripFuelQuery)
                ->selectRaw('
                    COALESCE(SUM(fuel_qty), 0)
                        as total_fuel_qty,

                    COALESCE(SUM(total_amount), 0)
                        as total_amount
                ')
                ->first();


            /*
            |--------------------------------------------------------------------------
            | Response
            |--------------------------------------------------------------------------
            */

            return response()->json([
                'success' => true,

                'message' =>
                    'App trip data loaded successfully.',

                'data' => $trips,

                'meta' => [
                    'totalTrips' => $trips->count(),

                    'totalStatus' => $totalStatus,

                    'tripFuelTotalStatus' =>
                        $tripFuelTotalStatus,

                    'totalFuelQty' => (float) (
                        $tripFuelSummary->total_fuel_qty ?? 0
                    ),

                    'totalFuelAmount' => (float) (
                        $tripFuelSummary->total_amount ?? 0
                    ),
                ],
            ], 200);

        } catch (\Throwable $exception) {

            report($exception);

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Failed to load app trip data.', 500);
        }
    }

    //

    public function getAppTripList(Request $request)
    {
        try {

            /*
            |--------------------------------------------------------------------------
            | Pagination Limit
            |--------------------------------------------------------------------------
            */

            $limit = (int) $request->get('limit', 200);

            if ($limit <= 0) {
                $limit = 200;
            }

            if ($limit > 200) {
                $limit = 200;
            }


            /*
            |--------------------------------------------------------------------------
            | Multi ID Helper
            |--------------------------------------------------------------------------
            */

            $makeIds = function ($value) {

                if ($value === null || $value === '') {
                    return [];
                }

                if (is_array($value)) {

                    $ids = $value;

                } else {

                    if (
                        strtolower(
                            trim((string) $value)
                        ) === 'all'
                    ) {
                        return [];
                    }

                    $ids = explode(
                        ',',
                        (string) $value
                    );
                }

                return collect($ids)
                    ->map(
                        fn ($id) =>
                        trim((string) $id)
                    )
                    ->filter(
                        fn ($id) =>
                        $id !== '' &&
                        strtolower($id) !== 'all'
                    )
                    ->unique()
                    ->values()
                    ->all();
            };


            /*
            |--------------------------------------------------------------------------
            | Trip Query
            |--------------------------------------------------------------------------
            */

            $query = TTrip::query()

                ->with([

                    /*
                    |--------------------------------------------------------------------------
                    | Basic
                    |--------------------------------------------------------------------------
                    */

                    'unit:id,name',
                    'creator:id,name',
                    'approver:id,name',


                    /*
                    |--------------------------------------------------------------------------
                    | Load / Unload Points
                    |--------------------------------------------------------------------------
                    |
                    | TTripResource
                    |
                    | loadPoints
                    | unloadPoints
                    |
                    */

                    'points.area:id,area_name_en',


                    /*
                    |--------------------------------------------------------------------------
                    | Supplier Bills
                    |--------------------------------------------------------------------------
                    */

                    'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',

                    'supplierBills.accountLedgerName:id,name',


                    /*
                    |--------------------------------------------------------------------------
                    | Income / Expense / Fuel
                    |--------------------------------------------------------------------------
                    */

                    'incomes',

                    'expenses',

                    'fuels',


                    /*
                    |--------------------------------------------------------------------------
                    | Customer Bills
                    |--------------------------------------------------------------------------
                    */

                    'customerBills.accountLedgerName:id,name',


                    /*
                    |--------------------------------------------------------------------------
                    | Trip Fuel Details
                    |--------------------------------------------------------------------------
                    */

                    'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',

                    'tripFuelDetails.driver:id,employeeId,employeeName',

                    'tripFuelDetails.accountLedgerName:id,name',

                    'tripFuelDetails.creator:id,name',

                    'tripFuelDetails.approver:id,name',

                    'tripFuelDetails.fuel:id,fuel_name',


                    /*
                    |--------------------------------------------------------------------------
                    | Customer Bill Head Total
                    |--------------------------------------------------------------------------
                    */

                    'customerBillHeadTotals',


                    /*
                    |--------------------------------------------------------------------------
                    | Suspense Issues
                    |--------------------------------------------------------------------------
                    */

                    'suspenseIssues.vehicle:id,tVehicleNo',

                    'suspenseIssues.employee:id,employeeId,employeeName',

                    'suspenseIssues.accountLedgerName:id,name',

                    'suspenseIssues.bank:id,name',


                    /*
                    |--------------------------------------------------------------------------
                    | Trip Vehicle / Driver / Helper / Customer
                    |--------------------------------------------------------------------------
                    */

                    'vehicleInfo:id,tVehicleNo,numberPlate',

                    'driverInfo:id,employeeId,employeeName',

                    'helperInfo:id,employeeId,employeeName',

                    'customerInfo:id,tradeName,dealerCode,phone',


                    /*
                    |--------------------------------------------------------------------------
                    | Vehicle KMPL
                    |--------------------------------------------------------------------------
                    */

                    'kmpls' => function ($q) {

                        $q->select(
                            'id',
                            'vehicle_id',
                            'company_id',
                            'record_date',
                            'employee_id',
                            'remarks',
                            'status'
                        )
                        ->whereRaw(
                            "LOWER(COALESCE(status, '')) = ?",
                            ['active']
                        )
                        ->orderByDesc('record_date')
                        ->orderByDesc('id');
                    },

                    'kmpls.vehicle:id,tVehicleNo,numberPlate',

                    'kmpls.details:id,kmpl_set_id,fuel_type,standard_kmpl,is_active',
                ])


                /*
                |--------------------------------------------------------------------------
                | Aggregate Amounts
                |--------------------------------------------------------------------------
                */

                ->withSum(
                    'incomes as sum_income_amount',
                    'income_amount'
                )

                ->withSum(
                    'expenses as sum_expense_amount',
                    'amount'
                )

                ->withSum(
                    'supplierBills as sum_supplier_amount',
                    'amount'
                )

                ->withSum(
                    'suspenseIssues as sum_advance_amount',
                    'advance_amount'
                )

                ->withSum(
                    'customerBills as sum_customer_bill_amount',
                    'amount'
                )

                ->withSum(
                    'tripFuelDetails as sum_trip_fuel_qty',
                    'fuel_qty'
                )

                ->withSum(
                    'tripFuelDetails as sum_trip_fuel_amount',
                    'total_amount'
                )

                ->withSum([
                    'fuels as in_sum_trip_fuel_qty' =>
                    function ($q) {

                        $q->whereIn(
                            'status',
                            [
                                'approved',
                                'valid'
                            ]
                        );
                    }
                ], 'quantity')

                ->withSum([
                    'fuels as in_sum_trip_fuel_amount' =>
                    function ($q) {

                        $q->whereIn(
                            'status',
                            [
                                'approved',
                                'valid'
                            ]
                        );
                    }
                ], 'total_cost');


            /*
            |--------------------------------------------------------------------------
            | Trip ID Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('tripId')) {

                $query->where(
                    'id',
                    $request->tripId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Vehicle Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('vehicleId')) {

                $vehicleIds = $makeIds(
                    $request->vehicleId
                );

                if (!empty($vehicleIds)) {

                    $query->whereIn(
                        'vehicleId',
                        $vehicleIds
                    );
                }
            }


            /*
            |--------------------------------------------------------------------------
            | Driver Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('driverId')) {

                $driverIds = $makeIds(
                    $request->driverId
                );

                if (!empty($driverIds)) {

                    $query->whereIn(
                        'driverId',
                        $driverIds
                    );
                }
            }


            /*
            |--------------------------------------------------------------------------
            | Customer Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('customerId')) {

                $query->where(
                    'customerId',
                    $request->customerId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Supplier Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('supplierId')) {

                $query->where(
                    'supplierId',
                    $request->supplierId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Date Range
            |--------------------------------------------------------------------------
            */

            if ($request->filled('startDate')) {

                $query->whereDate(
                    'startDateTime',
                    '>=',
                    $request->startDate
                );
            }

            if ($request->filled('endDate')) {

                $query->whereDate(
                    'startDateTime',
                    '<=',
                    $request->endDate
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Status Count
            |--------------------------------------------------------------------------
            |
            | Status filter apply count
            |
            */

            $statusCounts = (clone $query)
                ->select('status')
                ->selectRaw(
                    'COUNT(*) as total'
                )
                ->groupBy('status')
                ->pluck(
                    'total',
                    'status'
                )
                ->map(
                    fn ($total) =>
                    (int) $total
                )
                ->toArray();


            $totalStatus = [
                'all' =>
                    array_sum($statusCounts)
            ] + $statusCounts;


            /*
            |--------------------------------------------------------------------------
            | Status Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('status')) {

                if (is_array($request->status)) {

                    $query->whereIn(
                        'status',
                        $request->status
                    );

                } else {

                    $query->where(
                        'status',
                        $request->status
                    );
                }
            }


            /*
            |--------------------------------------------------------------------------
            | Trip Fuel Details Query
            |--------------------------------------------------------------------------
            */

            $tripFuelQuery =
                DB::table('trip_fuel_details')
                    ->whereNull('deleted_at');


            /*
            |--------------------------------------------------------------------------
            | Fuel - Trip Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('tripId')) {

                $tripFuelQuery->where(
                    'trip_id',
                    $request->tripId
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Fuel - Driver Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('driverId')) {

                $driverIds = $makeIds(
                    $request->driverId
                );

                if (!empty($driverIds)) {

                    $tripFuelQuery->whereIn(
                        'driver_id',
                        $driverIds
                    );
                }
            }


            /*
            |--------------------------------------------------------------------------
            | Fuel - Vehicle Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('vehicleId')) {

                $vehicleIds = $makeIds(
                    $request->vehicleId
                );

                if (!empty($vehicleIds)) {

                    $tripFuelQuery->whereIn(
                        'vehicle_id',
                        $vehicleIds
                    );
                }
            }


            /*
            |--------------------------------------------------------------------------
            | Fuel - Date Filter
            |--------------------------------------------------------------------------
            */

            if ($request->filled('startDate')) {

                $tripFuelQuery->whereDate(
                    'fuel_date',
                    '>=',
                    $request->startDate
                );
            }

            if ($request->filled('endDate')) {

                $tripFuelQuery->whereDate(
                    'fuel_date',
                    '<=',
                    $request->endDate
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Trip Fuel Status Count
            |--------------------------------------------------------------------------
            */

            $tripFuelStatusCounts =
                (clone $tripFuelQuery)

                    ->selectRaw("
                        LOWER(
                            COALESCE(
                                status,
                                'pending'
                            )
                        ) as status_key,

                        COUNT(*) as total
                    ")

                    ->groupByRaw("
                        LOWER(
                            COALESCE(
                                status,
                                'pending'
                            )
                        )
                    ")

                    ->pluck(
                        'total',
                        'status_key'
                    )

                    ->map(
                        fn ($total) =>
                        (int) $total
                    )

                    ->toArray();


            $tripFuelTotalStatus = [

                'all' =>
                    array_sum(
                        $tripFuelStatusCounts
                    ),

                'pending' =>
                    (int) (
                        $tripFuelStatusCounts[
                            'pending'
                        ] ?? 0
                    ),

                'approved' =>
                    (int) (
                        $tripFuelStatusCounts[
                            'approved'
                        ] ?? 0
                    ),

                'declined' =>
                    (int) (
                        $tripFuelStatusCounts[
                            'declined'
                        ] ?? 0
                    ),

                'valid' =>
                    (int) (
                        $tripFuelStatusCounts[
                            'valid'
                        ] ?? 0
                    ),
            ];


            /*
            |--------------------------------------------------------------------------
            | Fuel Total Qty / Amount
            |--------------------------------------------------------------------------
            */

            $tripFuelSummary =
                (clone $tripFuelQuery)

                    ->selectRaw('
                        COALESCE(
                            SUM(fuel_qty),
                            0
                        ) as total_fuel_qty,

                        COALESCE(
                            SUM(total_amount),
                            0
                        ) as total_amount
                    ')

                    ->first();


            /*
            |--------------------------------------------------------------------------
            | Pagination
            |--------------------------------------------------------------------------
            */

            $trips = $query
                ->orderByDesc('id')
                ->paginate($limit);


            /*
            |--------------------------------------------------------------------------
            | TTripResource Response
            |--------------------------------------------------------------------------
            */

            return TTripResource::collection(
                $trips
            )->additional([

                'success' => true,

                'message' =>
                    'App trip data loaded successfully.',

                'meta' => [

                    /*
                    |--------------------------------------------------------------------------
                    | Trip Summary
                    |--------------------------------------------------------------------------
                    */

                    'totalTrips' =>
                        $trips->total(),

                    'totalStatus' =>
                        $totalStatus,


                    /*
                    |--------------------------------------------------------------------------
                    | Fuel Summary
                    |--------------------------------------------------------------------------
                    */

                    'tripFuelTotalStatus' =>
                        $tripFuelTotalStatus,

                    'totalFuelQty' =>
                        (float) (
                            $tripFuelSummary
                                ->total_fuel_qty
                            ?? 0
                        ),

                    'totalFuelAmount' =>
                        (float) (
                            $tripFuelSummary
                                ->total_amount
                            ?? 0
                        ),
                ],
            ]);


        } catch (\Throwable $exception) {

            report($exception);

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Failed to load app trip data.', 500);
        }
    }



}
