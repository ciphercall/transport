<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TTripRequest;
use App\Http\Resources\Transport\TTripResource;
use App\Models\TTrip;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\TripCustomerBill;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Validator;
use App\Models\TripFuelDetail;
use App\Http\Resources\Transport\TripFuelDetailResource;
use App\Models\AccountLedgerName;

use App\Services\Transport\TripStatusService;
use Throwable;
use Illuminate\Support\Facades\Log;

class TTripController extends Controller
{

// helper function when status delivered trip not updated
    private function blockIfDelivered($trip)
{
    if (!$trip) {
        return response()->json([
            'success' => false,
            'message' => 'Trip not found.'
        ], 404);
    }

    if (strtolower(trim((string) $trip->status)) === 'delivered') {
        return response()->json([
            'success' => false,
            'message' => 'This trip is already delivered. No further update/delete is allowed.'
        ], 422);
    }

    return null;
}

//

//  index: with ALL tables data + sums

public function index000(Request $request)
{
    $limit = (int) $request->get('limit', 50);

    $query = TTrip::query()

        /* ================= EAGER LOADS ================= */
        ->with([
            'unit:id,name',
            'creator:id,name',
            'approver:id,name',

            // points
            'points.area:id,area_name_en',

            // supplier bills
            'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
            'supplierBills.accountLedgerName:id,name',

            // incomes / expenses
            'incomes',
            'expenses',
            'fuels',
            'customerBills.accountLedgerName:id,name',

            // new trip fuel details
            'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',
            'tripFuelDetails.driver:id,employeeId,employeeName',
            'tripFuelDetails.accountLedgerName:id,name',
            'tripFuelDetails.creator:id,name',
            'tripFuelDetails.approver:id,name',
            'tripFuelDetails.fuel:id,fuel_name',

            // totals
            'customerBillHeadTotals',

            // suspense
            'suspenseIssues.vehicle:id,tVehicleNo',
            'suspenseIssues.employee:id,employeeId,employeeName',
            'suspenseIssues.accountLedgerName:id,name',
            'suspenseIssues.bank:id,name',

            // trip level
            'vehicleInfo:id,tVehicleNo,numberPlate',
            'driverInfo:id,employeeId,employeeName',
            'helperInfo:id,employeeId,employeeName',
            'customerInfo:id,tradeName,dealerCode,phone',

            // vehicle wise latest active KMPL info
            'kmpls' => function ($q) {
                $q->select('id', 'vehicle_id', 'company_id', 'record_date', 'employee_id', 'remarks', 'status')
                    ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['active'])
                    ->orderByDesc('record_date')
                    ->orderByDesc('id');
            },
            'kmpls.vehicle:id,tVehicleNo,numberPlate',
            'kmpls.details:id,kmpl_set_id,fuel_type,standard_kmpl,is_active',
        ])

        /* ================= AGGREGATES ================= */
        ->withSum('incomes as sum_income_amount', 'income_amount')
        ->withSum('expenses as sum_expense_amount', 'amount')
        ->withSum('supplierBills as sum_supplier_amount', 'amount')
        ->withSum('suspenseIssues as sum_advance_amount', 'advance_amount')
        ->withSum('customerBills as sum_customer_bill_amount', 'amount')
        ->withSum('tripFuelDetails as sum_trip_fuel_qty', 'fuel_qty')
        ->withSum('tripFuelDetails as sum_trip_fuel_amount', 'total_amount')
        ->withSum(['fuels as in_sum_trip_fuel_qty' => function ($q) {
            $q->whereIn('status', ['approved', 'valid']);
        }], 'quantity')

        ->withSum(['fuels as in_sum_trip_fuel_amount' => function ($q) {
            $q->whereIn('status', ['approved', 'valid']);
        }], 'total_cost');


    /* ================= PRIMARY ID FILTERS ================= */
    if ($request->filled('tripTitle')) {
        $query->where('id', $request->tripTitle);
    }

    if ($request->filled('vehicleId')) {
        $query->where('vehicleId', $request->vehicleId);
    }

    if ($request->filled('driverId')) {
        $query->where('driverId', $request->driverId);
    }

    if ($request->filled('customerId')) {
        $query->where('customerId', $request->customerId);
    }

    if ($request->filled('supplierId')) {
        $query->where('supplierId', $request->supplierId);
    }

    /* ================= DATE RANGE (startDateTime) ================= */
    if ($request->filled('startDate')) {
        $query->whereDate('startDateTime', '>=', $request->startDate);
    }

    if ($request->filled('endDate')) {
        $query->whereDate('startDateTime', '<=', $request->endDate);
    }

     /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise, without status filter
    |--------------------------------------------------------------------------
    */
    $statusCounts = (clone $query)
        ->select('status')
        ->selectRaw('COUNT(*) as total')
        ->groupBy('status')
        ->pluck('total', 'status')
        ->map(fn ($total) => (int) $total)
        ->toArray();

    $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;

      /* ================= STATUS FILTER ================= */
    if ($request->filled('status')) {
        if (is_array($request->status)) {
            $query->whereIn('status', $request->status);
        } else {
            $query->where('status', $request->status);
        }
    }


    /* ================= SORT & PAGINATION ================= */
    $trips = $query
        ->orderByDesc('id')
        ->paginate($limit);

    // return TTripResource::collection($trips);

    return TTripResource::collection($trips)->additional([
        'meta' => [
            'totalStatus' => $totalStatus,
        ],
    ]);
}

public function index(Request $request)
{
    $limit = (int) $request->get('limit', 50);

    /*
    |--------------------------------------------------------------------------
    | Multi ID helper
    |--------------------------------------------------------------------------
    */
    $makeIds = function ($value) {
        if ($value === null || $value === '') {
            return [];
        }

        if (is_array($value)) {
            $ids = $value;
        } else {
            if (strtolower(trim((string) $value)) === 'all') {
                return [];
            }

            $ids = explode(',', (string) $value);
        }

        return collect($ids)
            ->map(fn ($id) => trim((string) $id))
            ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
            ->unique()
            ->values()
            ->all();
    };

    $query = TTrip::query()

        /* ================= EAGER LOADS ================= */
        ->with([
            'unit:id,name',
            'creator:id,name',
            'approver:id,name',

            // points
            'points.area:id,area_name_en',

            // supplier bills
            'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
            'supplierBills.accountLedgerName:id,name',

            // incomes / expenses
            'incomes',
            'expenses',
            'fuels',
            'customerBills.accountLedgerName:id,name',

            // new trip fuel details
            'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',
            'tripFuelDetails.driver:id,employeeId,employeeName',
            'tripFuelDetails.accountLedgerName:id,name',
            'tripFuelDetails.creator:id,name',
            'tripFuelDetails.approver:id,name',
            'tripFuelDetails.fuel:id,fuel_name',

            // totals
            'customerBillHeadTotals',

            // suspense
            'suspenseIssues.vehicle:id,tVehicleNo',
            'suspenseIssues.employee:id,employeeId,employeeName',
            'suspenseIssues.accountLedgerName:id,name',
            'suspenseIssues.bank:id,name',

            // trip level
            'vehicleInfo:id,tVehicleNo,numberPlate',
            'driverInfo:id,employeeId,employeeName',
            'helperInfo:id,employeeId,employeeName',
            'customerInfo:id,tradeName,dealerCode,phone',

            // vehicle wise latest active KMPL info
            'kmpls' => function ($q) {
                $q->select('id', 'vehicle_id', 'company_id', 'record_date', 'employee_id', 'remarks', 'status')
                    ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['active'])
                    ->orderByDesc('record_date')
                    ->orderByDesc('id');
            },
            'kmpls.vehicle:id,tVehicleNo,numberPlate',
            'kmpls.details:id,kmpl_set_id,fuel_type,standard_kmpl,is_active',
        ])

        /* ================= AGGREGATES ================= */
        ->withSum('incomes as sum_income_amount', 'income_amount')
        ->withSum('expenses as sum_expense_amount', 'amount')
        ->withSum('supplierBills as sum_supplier_amount', 'amount')
        ->withSum('suspenseIssues as sum_advance_amount', 'advance_amount')
        ->withSum('customerBills as sum_customer_bill_amount', 'amount')
        ->withSum('tripFuelDetails as sum_trip_fuel_qty', 'fuel_qty')
        ->withSum('tripFuelDetails as sum_trip_fuel_amount', 'total_amount')
        ->withSum(['fuels as in_sum_trip_fuel_qty' => function ($q) {
            $q->whereIn('status', ['approved', 'valid']);
        }], 'quantity')

        ->withSum(['fuels as in_sum_trip_fuel_amount' => function ($q) {
            $q->whereIn('status', ['approved', 'valid']);
        }], 'total_cost');


    /* ================= PRIMARY ID FILTERS ================= */
    if ($request->filled('tripTitle')) {
        $query->where('id', $request->tripTitle);
    }

    if ($request->filled('vehicleId')) {
        $vehicleIds = $makeIds($request->vehicleId);

        if (!empty($vehicleIds)) {
            $query->whereIn('vehicleId', $vehicleIds);
        }
    }

    if ($request->filled('driverId')) {
        $driverIds = $makeIds($request->driverId);

        if (!empty($driverIds)) {
            $query->whereIn('driverId', $driverIds);
        }
    }

    if ($request->filled('customerId')) {
        $query->where('customerId', $request->customerId);
    }

    if ($request->filled('supplierId')) {
        $query->where('supplierId', $request->supplierId);
    }

    /* ================= DATE RANGE (startDateTime) ================= */
    if ($request->filled('startDate')) {
        $query->whereDate('startDateTime', '>=', $request->startDate);
    }

    if ($request->filled('endDate')) {
        $query->whereDate('startDateTime', '<=', $request->endDate);
    }

     /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise, without status filter
    |--------------------------------------------------------------------------
    */
    $statusCounts = (clone $query)
        ->select('status')
        ->selectRaw('COUNT(*) as total')
        ->groupBy('status')
        ->pluck('total', 'status')
        ->map(fn ($total) => (int) $total)
        ->toArray();

    $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;

        //
            /*
        |--------------------------------------------------------------------------
        | Trip Fuel Details Summary - separate meta
        |--------------------------------------------------------------------------
        */
        $tripFuelDetailsQuery = DB::table('trip_fuel_details')
            ->whereNull('deleted_at');

        if ($request->filled('tripTitle')) {
            $tripFuelDetailsQuery->where('trip_id', $request->tripTitle);
        }

        if ($request->filled('headId')) {
            $tripFuelDetailsQuery->where('head_id', $request->headId);
        }

        if ($request->filled('driverId')) {
            $driverIds = $makeIds($request->driverId);

            if (!empty($driverIds)) {
                $tripFuelDetailsQuery->whereIn('driver_id', $driverIds);
            }
        }

        if ($request->filled('vehicleId')) {
            $vehicleIds = $makeIds($request->vehicleId);

            if (!empty($vehicleIds)) {
                $tripFuelDetailsQuery->whereIn('vehicle_id', $vehicleIds);
            }
        }

        if ($request->filled('startDate')) {
            $tripFuelDetailsQuery->whereDate('fuel_date', '>=', $request->startDate);
        }

        if ($request->filled('endDate')) {
            $tripFuelDetailsQuery->whereDate('fuel_date', '<=', $request->endDate);
        }

        /*
        |--------------------------------------------------------------------------
        | Trip Fuel Details Status Count - separate from TTrip totalStatus
        |--------------------------------------------------------------------------
        */
        $tripFuelStatusCounts = (clone $tripFuelDetailsQuery)
            ->selectRaw("LOWER(COALESCE(status, 'pending')) as status_key, COUNT(*) as total")
            ->groupByRaw("LOWER(COALESCE(status, 'pending'))")
            ->pluck('total', 'status_key')
            ->map(fn ($total) => (int) $total)
            ->toArray();

        $tripFuelTotalStatus = [
            'all'      => array_sum($tripFuelStatusCounts),
            'pending'  => (int) ($tripFuelStatusCounts['pending'] ?? 0),
            'approved' => (int) ($tripFuelStatusCounts['approved'] ?? 0),
            'declined' => (int) ($tripFuelStatusCounts['declined'] ?? 0),
            'valid'    => (int) ($tripFuelStatusCounts['valid'] ?? 0),
        ];

        /*
        |--------------------------------------------------------------------------
        | Trip Fuel Details Total Fuel Qty & Total Amount
        |--------------------------------------------------------------------------
        */
        $tripFuelSummary = (clone $tripFuelDetailsQuery)
            ->selectRaw('
                COALESCE(SUM(fuel_qty), 0) as total_fuel_qty,
                COALESCE(SUM(total_amount), 0) as total_amount
            ')
            ->first();
        //

      /* ================= STATUS FILTER ================= */
    if ($request->filled('status')) {
        if (is_array($request->status)) {
            $query->whereIn('status', $request->status);
        } else {
            $query->where('status', $request->status);
        }
    }


    /* ================= SORT & PAGINATION ================= */
    $trips = $query
        ->orderByDesc('id')
        ->paginate($limit);

    // return TTripResource::collection($trips);

    return TTripResource::collection($trips)->additional([
        'meta' => [
            'totalStatus' => $totalStatus,
            //
            'tripFuelTotalStatus' => $tripFuelTotalStatus,
            'totalFuelQty'        => (float) ($tripFuelSummary->total_fuel_qty ?? 0),
            'totalAmount'         => (float) ($tripFuelSummary->total_amount ?? 0),
        ],
    ]);
}

public function store(Request $r)
{
    DB::beginTransaction();

    try {
        $mainSupplierId = $r->input('supplierId') ?? $r->input('supplierBill.0.supplierId');
        $firstClient = collect($r->input('clients', []))->first();

        // ================= TRIP =================
        $trip = TTrip::create([
            'companyId' => $r->companyId,
            'tripType'  => $r->tripType,

            'voucherNumber' => $r->voucherNumber,
            'challanNumber' => $r->challanNumber,
            'tripTitle'     => $r->tripTitle,
            'orderNo'       => $r->orderNo,
            'gatePassNo'    => $r->gatePassNo,

            'startDateTime'  => $r->startDateTime ? Carbon::parse($r->startDateTime) : null,
            'unloadDateTime' => $r->unloadDateTime ? Carbon::parse($r->unloadDateTime) : null,

            'loadPointIds'   => $r->loadPointIds,
            'unloadPointIds' => $r->unloadPointIds,

            'vehicleArrangement' => $r->vehicleArrangement ?? 'ownVehicle',
            'vehicleId'          => $r->vehicleId,
            'vehicleNumber'      => $r->vehicleNumber,
            'odometerStart'      => $r->odometerStart,
            'odometerEnd'        => $r->odometerEnd,

            'tank_capacity'        => $r->tank_capacity,
            'opening_fuel_qty'     => $r->opening_fuel_qty ?? 0,
            'opening_fuel_is_full' => $r->has('opening_fuel_is_full')
                ? filter_var($r->opening_fuel_is_full, FILTER_VALIDATE_BOOLEAN)
                : true,

            'driverId'           => $r->driverId,
            'helperId'           => $r->helperId,

            'goods'      => $r->input('cargo.goods'),
            'qty'        => $r->input('cargo.qty', 0),
            'unitId'     => $r->input('cargo.unitId'),
            'productIds' => $r->input('cargo.productId', []),

            'supplierId' => $mainSupplierId ? (int) $mainSupplierId : null,

            'customerId'     => $firstClient['customerId'] ?? null,
            'customerName'   => $firstClient['referenceName'] ?? null,
            'referencePhone' => $firstClient['referencePhone'] ?? null,

            'tripSuspensAmount' => $r->tripSuspensAmount ?? 0,
            'note'              => $r->note,

            'status' => 'draft',
            'crBy'   => auth()->id(),
        ]);

        // ================= TRIP POINTS =================
        foreach ($r->input('tripPoints', []) as $row) {
            DB::table('t_trip_points')->insert([
                'trip_id'            => $trip->id,
                'area_id'            => $row['area_id'],
                'point_type'         => $row['point_type'],
                'loadUnloadSequence' => $row['loadUnloadSequence'] ?? null,
                'reach_time'         => $row['reach_time'] ?? null,
                'leave_time'         => $row['leave_time'] ?? null,
                'note'               => $row['note'] ?? null,
                'cr_by'              => auth()->id(),
                'status'             => $row['status'] ?? 'active',
                'created_at'         => now(),
                'updated_at'         => now(),
            ]);
        }

        // ================= SUPPLIER BILLS =================
        foreach ($r->input('supplierBill', []) as $row) {
            DB::table('trip_supplier_bills')->insert([
                'trip_id'        => $trip->id,
                'supplierId'     => $row['supplierId'],
                'head_id'        => $row['head_id'],
                'date'           => !empty($row['date']) ? Carbon::parse($row['date'])->format('Y-m-d') : null,
                'voucher_number' => $row['voucher_number'],
                'amount'         => $row['amount'],
                'note'           => $row['note'] ?? null,
                'cr_by'          => auth()->id(),
                'status'         => 'pending',
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);
        }

        // ================= CUSTOMER BILLS =================
        foreach ($r->input('clients', []) as $client) {
            foreach (($client['ClientBill'] ?? []) as $bill) {
                DB::table('trip_customer_bills')->insert([
                    'trip_id'        => $trip->id,
                    'customer_id'    => $client['customerId'] ?? $bill['customer_id'] ?? null,
                    'referenceName'  => $client['referenceName'] ?? null,
                    'head_id'        => $bill['head_id'] ?? null,
                    'date'           => !empty($bill['date']) ? Carbon::parse($bill['date'])->format('Y-m-d') : null,
                    'voucher_number' => $bill['voucher_number'] ?? null,
                    'amount'         => $bill['amount'] ?? 0,
                    'phoneNumber'    => $bill['phone'] ?? $client['referencePhone'] ?? null,
                    'loadPointIds'   => !empty($client['loadPointIds']) ? json_encode($client['loadPointIds']) : null,
                    'unloadPointIds' => !empty($client['unloadPointIds']) ? json_encode($client['unloadPointIds']) : null,
                    'tripType'       => $client['tripType'] ?? null,
                    'note'           => $bill['note'] ?? $client['note'] ?? null,
                    'cr_by'          => auth()->id(),
                    'status'         => 'pending',
                    'created_at'     => now(),
                    'updated_at'     => now(),
                ]);
            }
        }

        // ================= TRIP FUEL DETAILS =================
        foreach ($r->input('tripFuelDetails', []) as $row) {
            $fuelQty = (float) ($row['fuel_qty'] ?? 0);
            $unitPrice = (float) ($row['unit_price'] ?? 0);
            $totalAmount = isset($row['total_amount'])
                ? (float) $row['total_amount']
                : ($fuelQty * $unitPrice);

            DB::table('trip_fuel_details')->insert([
                'voucher_no'     => $row['voucher_no'] ?? null,
                'trip_id'        => $trip->id,
                'vehicle_id'     => $row['vehicle_id'] ?? $r->vehicleId ?? null,
                'driver_id'      => $row['driver_id'] ?? $r->driverId ?? null,
                'head_id'        => $row['head_id'] ?? null,
                'fuel_id'        => $row['fuel_id'] ?? null,
                'fuel_date'      => !empty($row['fuel_date']) ? Carbon::parse($row['fuel_date'])->format('Y-m-d') : null,
                'fuel_qty'       => $fuelQty,
                'unit_price'     => $unitPrice,
                'total_amount'   => $totalAmount,
                'odometer'       => isset($row['odometer']) ? (float) $row['odometer'] : null,
                'source_type'    => $row['source_type'] ?? 'external_pump',
                'payment_source' => $row['payment_source'] ?? null,
                'note'           => $row['note'] ?? null,
                'crBy'           => auth()->id(),
                'status'         => $row['status'] ?? 'pending',
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);
        }

        // ================= SUSPENSE =================
        if ((float) $r->tripSuspensAmount > 0) {

             // trip driverId wise ledger
            $driverLedger = AccountLedgerName::where('partyId', $trip->driverId)
            ->where('partyType', 'E')
            ->first();

            if (!$driverLedger) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'This trip driver ledger was not found in account_ledger_name.'
                ], 422);
            }

            // model same voucher format
            $nextVoucherNo = 'TSI' . date('y') . date('m') . str_pad(
                ((int) DB::table('trip_suspense_issues')->max('id')) + 1,
                4,
                '0',
                STR_PAD_LEFT
            );

            DB::table('trip_suspense_issues')->insert([
                'trip_id'        => $trip->id,
                'driver_id'      => $r->input('driver_id', $r->input('driverId')),
                'vehicle_id'     => $r->input('vehicle_id', $r->input('vehicleId')),
                // 'voucher_number' => 'TSI' . now()->format('ymdHis'),
                'voucher_number' => $nextVoucherNo,
                'issue_date'     => now(),
                'advance_amount' => $r->tripSuspensAmount,
                'payment_method' => 'cash',
                'paymentHead_id' => $r->input('paymentHead_id', $r->input('tripSuspenseIssues.paymentHead_id')),
                // 'account_head'   => $r->input('account_head', $r->input('tripSuspenseIssues.account_head')),
                'account_head'   => $driverLedger->id, // auto set from driver ledger
                'purpose'        => 'trip advance',
                'note'           => $r->input('note', $r->input('tripSuspenseIssues.note')),
                'cr_by'          => auth()->id(),
                'status'         => 'pending',
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);
        }

        // ================= Recalculate totals =================
        $sumSupplier = (float) DB::table('trip_supplier_bills')->where('trip_id', $trip->id)->sum('amount');
        $sumCustomer = (float) DB::table('trip_customer_bills')->where('trip_id', $trip->id)->sum('amount');

        $trip->update([
            'totalSupplierBill' => $sumSupplier,
            'totalCustomerBill' => $sumCustomer,
        ]);

        DB::commit();

        return new TTripResource(
            $trip->fresh()->load([
                'points.area:id,area_name_en',
                'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
                'supplierBills.accountLedgerName:id,name',
                'customerBills.accountLedgerName:id,name',
                'customerBillHeadTotals',
                'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',
                'tripFuelDetails.driver:id,employeeId,employeeName',
                'tripFuelDetails.accountLedgerName:id,name',
                'tripFuelDetails.creator:id,name',
                'tripFuelDetails.approver:id,name',
                'tripFuelDetails.fuel:id,fuel_name',
                'suspenseIssues.vehicle:id,tVehicleNo',
                'suspenseIssues.employee:id,employeeId,employeeName',
                'suspenseIssues.accountLedgerName:id,name',
                // 'suspenseIssues.bank:id,bankName,accountNo,shortName',
                'suspenseIssues.bank:id,name',
                'vehicleInfo:id,tVehicleNo,numberPlate',
                'driverInfo:id,employeeId,employeeName',
                'helperInfo:id,employeeId,employeeName',
                'customerInfo:id,tradeName,dealerCode,phone',
                'unit:id,name',
                'creator:id,name',
                'approver:id,name',
                'incomes',
                'expenses',
                'fuels',
            ])->loadSum('incomes as sum_income_amount', 'income_amount')
              ->loadSum('expenses as sum_expense_amount', 'amount')
              ->loadSum('supplierBills as sum_supplier_amount', 'amount')
              ->loadSum('suspenseIssues as sum_advance_amount', 'advance_amount')
              ->loadSum('customerBills as sum_customer_bill_amount', 'amount')
              ->loadSum('tripFuelDetails as sum_trip_fuel_qty', 'fuel_qty')
              ->loadSum('tripFuelDetails as sum_trip_fuel_amount', 'total_amount')
        );
    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

// ✅ Show one trip

public function show($id)
{
    $trip = TTrip::query()
        ->with([
            // basic
            'unit:id,name',
            'creator:id,name',
            'approver:id,name',

            // points
            'points.area:id,area_name_en',

            // supplier bills
            'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
            'supplierBills.accountLedgerName:id,name',

            // incomes / expenses / fuels
            'incomes',
            'expenses',
            'fuels',

            // new trip fuel details
            'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',
            'tripFuelDetails.driver:id,employeeId,employeeName',
            'tripFuelDetails.accountLedgerName:id,name',
            'tripFuelDetails.creator:id,name',
            'tripFuelDetails.approver:id,name',
            'tripFuelDetails.fuel:id,fuel_name',

            // customer bills
            'customerBills.accountLedgerName:id,name',
            'customerBillHeadTotals',

            // suspense
            'suspenseIssues.vehicle:id,tVehicleNo',
            'suspenseIssues.employee:id,employeeId,employeeName',
            'suspenseIssues.accountLedgerName:id,name',
            'suspenseIssues.bank:id,name',

            // trip level
            'vehicleInfo:id,tVehicleNo,numberPlate',
            'driverInfo:id,employeeId,employeeName',
            'helperInfo:id,employeeId,employeeName',
            'customerInfo:id,tradeName,dealerCode,phone',

             // vehicle wise latest active KMPL info
            'kmpls' => function ($q) {
                $q->select('id', 'vehicle_id', 'company_id', 'record_date', 'employee_id', 'remarks', 'status')
                    ->whereRaw("LOWER(COALESCE(status, '')) = ?", ['active'])
                    ->orderByDesc('record_date')
                    ->orderByDesc('id');
            },
            'kmpls.vehicle:id,tVehicleNo,numberPlate',
            'kmpls.details:id,kmpl_set_id,fuel_type,standard_kmpl,is_active',
        ])
        ->withSum('incomes as sum_income_amount', 'income_amount')
        ->withSum('expenses as sum_expense_amount', 'amount')
        ->withSum('supplierBills as sum_supplier_amount', 'amount')
        ->withSum('suspenseIssues as sum_advance_amount', 'advance_amount')
        ->withSum('customerBills as sum_customer_bill_amount', 'amount')
        ->withSum('tripFuelDetails as sum_trip_fuel_qty', 'fuel_qty')
        ->withSum('tripFuelDetails as sum_trip_fuel_amount', 'total_amount')
        ->withSum([
            'fuels as in_sum_trip_fuel_qty' => function ($q) {
                $q->whereIn('status', ['approved', 'valid']);
            }
        ], 'quantity')
        ->withSum([
            'fuels as in_sum_trip_fuel_amount' => function ($q) {
                $q->whereIn('status', ['approved', 'valid']);
            }
        ], 'total_cost')
        ->findOrFail($id);

    return new TTripResource($trip);
}

public function update(Request $r, $id)
{
    DB::beginTransaction();
    try {

        $trip = TTrip::lockForUpdate()->find($id);

        if (!$trip) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        // status delivered not updated
        if ($blocked = $this->blockIfDelivered($trip)) {
            DB::rollBack();
            return $blocked;
        }
       //

        $mainSupplierId = $r->input('supplierId') ?? $r->input('supplierBill.0.supplierId');

        $cargoGoods    = $r->input('cargo.goods');
        $cargoQty      = $r->input('cargo.qty', 0);
        $cargoUnit     = $r->input('cargo.unitId');
        $cargoProducts = $r->input('cargo.productId', $r->input('cargo.productIds', []));

        $loadPointIds   = $r->has('loadPointIds')   ? $r->input('loadPointIds', [])   : $trip->loadPointIds;
        $unloadPointIds = $r->has('unloadPointIds') ? $r->input('unloadPointIds', []) : $trip->unloadPointIds;

        // ================= TRIP UPDATE =================
        $trip->update([
            'companyId' => $r->companyId ?? $trip->companyId,
            'tripType'  => $r->tripType  ?? $trip->tripType,

            'voucherNumber' => $r->voucherNumber ?? $trip->voucherNumber,
            'challanNumber' => $r->challanNumber ?? $trip->challanNumber,
            'tripTitle'     => $r->tripTitle ?? $trip->tripTitle,
            'orderNo'       => $r->orderNo ?? $trip->orderNo,
            'gatePassNo'    => $r->gatePassNo ?? $trip->gatePassNo,

            'startDateTime'  => $r->startDateTime ? Carbon::parse($r->startDateTime) : $trip->startDateTime,
            'unloadDateTime' => $r->unloadDateTime ? Carbon::parse($r->unloadDateTime) : $trip->unloadDateTime,

            'loadPointIds'   => $loadPointIds,
            'unloadPointIds' => $unloadPointIds,

            'vehicleArrangement' => $r->vehicleArrangement ?? $trip->vehicleArrangement,
            'vehicleId'          => $r->vehicleId ?? $trip->vehicleId,
            'vehicleNumber'      => $r->vehicleNumber ?? $trip->vehicleNumber,

            'odometerStart' => $r->odometerStart ?? $trip->odometerStart,
            'odometerEnd'   => $r->odometerEnd ?? $trip->odometerEnd,


            'tank_capacity' => $r->has('tank_capacity')
            ? $r->tank_capacity
            : $trip->tank_capacity,

            'opening_fuel_qty' => $r->has('opening_fuel_qty')
            ? $r->opening_fuel_qty
            : $trip->opening_fuel_qty,

            'opening_fuel_is_full' => $r->has('opening_fuel_is_full')
            ? filter_var($r->opening_fuel_is_full, FILTER_VALIDATE_BOOLEAN)
            : $trip->opening_fuel_is_full,

            'driverId' => $r->driverId ?? $trip->driverId,
            'helperId' => $r->helperId ?? $trip->helperId,

            'outsideDriverInfo' => $r->outsideDriverInfo ?? $trip->outsideDriverInfo,
            'outsideHelperInfo' => $r->outsideHelperInfo ?? $trip->outsideHelperInfo,
            'outsideVehicleType'=> $r->outsideVehicleType ?? $trip->outsideVehicleType,
            'outsideVehicleSize'=> $r->outsideVehicleSize ?? $trip->outsideVehicleSize,

            'goods'      => $cargoGoods ?? $trip->goods,
            'qty'        => $cargoQty ?? $trip->qty,
            'unitId'     => $cargoUnit ?? $trip->unitId,
            'productIds' => $cargoProducts ?? $trip->productIds,

            'supplierId' => $mainSupplierId !== null ? (int)$mainSupplierId : $trip->supplierId,

            'customerId'     => $r->customerId ?? $trip->customerId,
            'customerName'   => $r->customerName ?? $trip->customerName,
            'referencePhone' => $r->referencePhone ?? $trip->referencePhone,

            'tripSuspensAmount' => $r->tripSuspensAmount ?? $trip->tripSuspensAmount,
            'note'              => $r->note ?? $trip->note,

            'updatedBy' => auth()->id(),
        ]);

        // ================= TRIP POINTS (UPSERT) =================
        foreach ($r->input('tripPoints', []) as $row) {

            $payload = [
                'trip_id'            => $trip->id,
                'area_id'            => $row['area_id'],
                'point_type'         => $row['point_type'],
                'loadUnloadSequence' => $row['loadUnloadSequence'] ?? null,
                'reach_time'         => $row['reach_time'] ?? null,
                'leave_time'         => $row['leave_time'] ?? null,
                'note'               => $row['note'] ?? null,
                'status'             => $row['status'] ?? 'active',
                'updated_at'         => now(),
            ];

            if (!empty($row['id'])) {
                $affected = DB::table('t_trip_points')
                    ->where('id', $row['id'])
                    ->where('trip_id', $trip->id)
                    ->update($payload);

                if ($affected === 0) {
                    return response()->json([
                        'success' => false,
                        'message' => "Trip point id {$row['id']} not found for this trip."
                    ], 404);
                }
            } else {
                $payload['cr_by']      = auth()->id();
                $payload['created_at'] = now();
                DB::table('t_trip_points')->insert($payload);
            }
        }

        if (is_array($r->deletedTripPointIds) && count($r->deletedTripPointIds) > 0) {
            DB::table('t_trip_points')
                ->where('trip_id', $trip->id)
                ->whereIn('id', $r->deletedTripPointIds)
                ->delete();
        }

        // ================= SUPPLIER BILLS (UPSERT) =================
        foreach ($r->input('supplierBill', []) as $row) {

            $payload = [
                'trip_id'        => $trip->id,
                'supplierId'     => $row['supplierId'],
                'head_id'        => $row['head_id'],
                'date'           => !empty($row['date']) ? Carbon::parse($row['date'])->format('Y-m-d') : null,
                'voucher_number' => $row['voucher_number'],
                'amount'         => $row['amount'],
                'note'           => $row['note'] ?? null,
                'status'         => $row['status'] ?? 'pending',
                'updated_at'     => now(),
            ];

            if (!empty($row['id'])) {
                $affected = DB::table('trip_supplier_bills')
                    ->where('id', $row['id'])
                    ->where('trip_id', $trip->id)
                    ->update($payload);

                if ($affected === 0) {
                    return response()->json([
                        'success' => false,
                        'message' => "Supplier bill id {$row['id']} not found for this trip."
                    ], 404);
                }
            } else {
                $payload['cr_by']      = auth()->id();
                $payload['created_at'] = now();
                DB::table('trip_supplier_bills')->insert($payload);
            }
        }

        if (is_array($r->deletedSupplierBillIds) && count($r->deletedSupplierBillIds) > 0) {
            DB::table('trip_supplier_bills')
                ->where('trip_id', $trip->id)
                ->whereIn('id', $r->deletedSupplierBillIds)
                ->delete();
        }

        // ================= CUSTOMER BILLS (UPSERT) =================
        foreach ($r->input('ClientBill', []) as $row) {

            $payload = [
                'trip_id'        => $trip->id,
                'customer_id'    => $row['customer_id'],
                'head_id'        => $row['head_id'],
                'date'           => !empty($row['date']) ? Carbon::parse($row['date'])->format('Y-m-d') : null,
                'voucher_number' => $row['voucher_number'],
                'amount'         => $row['amount'],
                'note'           => $row['note'] ?? null,
                'status'         => $row['status'] ?? 'pending',
                'updated_at'     => now(),
            ];

            if (!empty($row['id'])) {
                $affected = DB::table('trip_customer_bills')
                    ->where('id', $row['id'])
                    ->where('trip_id', $trip->id)
                    ->update($payload);

                if ($affected === 0) {
                    return response()->json([
                        'success' => false,
                        'message' => "Customer bill id {$row['id']} not found for this trip."
                    ], 404);
                }
            } else {
                $payload['cr_by']      = auth()->id();
                $payload['created_at'] = now();
                DB::table('trip_customer_bills')->insert($payload);
            }
        }

        if (is_array($r->deletedCustomerBillIds) && count($r->deletedCustomerBillIds) > 0) {
            DB::table('trip_customer_bills')
                ->where('trip_id', $trip->id)
                ->whereIn('id', $r->deletedCustomerBillIds)
                ->delete();
        }

        // ================= TRIP FUEL DETAILS (UPSERT) =================
        foreach ($r->input('tripFuelDetails', []) as $row) {
            $fuelQty = (float) ($row['fuel_qty'] ?? 0);
            $unitPrice = (float) ($row['unit_price'] ?? 0);
            $totalAmount = isset($row['total_amount'])
                ? (float) $row['total_amount']
                : ($fuelQty * $unitPrice);

            $payload = [
                'voucher_no'     => $row['voucher_no'] ?? null,
                'trip_id'        => $trip->id,
                'vehicle_id'     => $row['vehicle_id'] ?? $trip->vehicleId ?? null,
                'driver_id'      => $row['driver_id'] ?? $trip->driverId ?? null,
                'head_id'        => $row['head_id'] ?? null,
                'fuel_id'        => $row['fuel_id'] ?? null,
                'fuel_date'      => !empty($row['fuel_date']) ? Carbon::parse($row['fuel_date'])->format('Y-m-d') : null,
                'fuel_qty'       => $fuelQty,
                'unit_price'     => $unitPrice,
                'total_amount'   => $totalAmount,
                'odometer'       => isset($row['odometer']) ? (float) $row['odometer'] : null,
                'source_type'    => $row['source_type'] ?? 'external_pump',
                'payment_source' => $row['payment_source'] ?? null,
                'note'           => $row['note'] ?? null,
                'status'         => $row['status'] ?? 'pending',
                'updated_at'     => now(),
            ];

            if (!empty($row['id'])) {
                $affected = DB::table('trip_fuel_details')
                    ->where('id', $row['id'])
                    ->where('trip_id', $trip->id)
                    ->update($payload);

                if ($affected === 0) {
                    return response()->json([
                        'success' => false,
                        'message' => "Trip fuel detail id {$row['id']} not found for this trip."
                    ], 404);
                }
            } else {
                $payload['crBy'] = auth()->id();
                $payload['created_at'] = now();
                DB::table('trip_fuel_details')->insert($payload);
            }
        }

        if (is_array($r->deletedTripFuelDetailIds) && count($r->deletedTripFuelDetailIds) > 0) {
            DB::table('trip_fuel_details')
                ->where('trip_id', $trip->id)
                ->whereIn('id', $r->deletedTripFuelDetailIds)
                ->delete();
        }

        // ================= SUSPENSE (UPDATE OR INSERT) =================
        $suspAmount = (float) ($r->tripSuspensAmount ?? 0);

        if ($suspAmount > 0) {

            $sid = $r->input('tripSuspenseIssues.id')
                ?? DB::table('trip_suspense_issues')
                    ->where('trip_id', $trip->id)
                    ->where('status', 'pending')
                    ->value('id');

            $payload = [
                'trip_id'        => $trip->id,
                'driver_id'      => $r->input('driver_id', $r->input('driverId')),
                'vehicle_id'     => $r->input('vehicle_id', $r->input('vehicleId')),
                'advance_amount' => $suspAmount,
                'payment_method' => $r->input('tripSuspenseIssues.payment_method', 'cash'),
                'issue_date'     => $r->input('tripSuspenseIssues.issue_date', now()),
                'paymentHead_id' => $r->input('paymentHead_id', $r->input('tripSuspenseIssues.paymentHead_id')),
                'account_head'   => $r->input('account_head',   $r->input('tripSuspenseIssues.account_head')),
                'purpose'        => $r->input('tripSuspenseIssues.purpose', 'trip advance'),
                'note'           => $r->input('tripSuspenseIssues.note', $r->note),
                'updated_at'     => now(),
            ];

            if ($sid) {
                DB::table('trip_suspense_issues')
                    ->where('id', $sid)
                    ->where('trip_id', $trip->id)
                    ->update($payload);
            } else {
                $payload['voucher_number'] = 'TSI' . now()->format('ymdHis');
                $payload['cr_by']          = auth()->id();
                $payload['status']         = 'pending';
                $payload['created_at']     = now();
                DB::table('trip_suspense_issues')->insert($payload);
            }

        } else {
            DB::table('trip_suspense_issues')
                ->where('trip_id', $trip->id)
                ->where('status', 'pending')
                ->delete();
        }

        // ================= Recalculate totals =================
        $sumSupplier = (float) DB::table('trip_supplier_bills')->where('trip_id', $trip->id)->sum('amount');
        $sumCustomer = (float) DB::table('trip_customer_bills')->where('trip_id', $trip->id)->sum('amount');

        $trip->update([
            'totalSupplierBill' => $sumSupplier,
            'totalCustomerBill' => $sumCustomer,
        ]);

        DB::commit();

        return new TTripResource(
            $trip->fresh()->load([
                'points.area:id,area_name_en',
                'supplierBills.supplier:id,tradeName,dealerCode,contactPerson,phone',
                'supplierBills.accountLedgerName:id,name',
                'customerBills.accountLedgerName:id,name',
                'customerBillHeadTotals',
                'tripFuelDetails.vehicle:id,tVehicleNo,numberPlate',
                'tripFuelDetails.driver:id,employeeId,employeeName',
                'tripFuelDetails.accountLedgerName:id,name',
                'tripFuelDetails.creator:id,name',
                'tripFuelDetails.approver:id,name',
                'suspenseIssues.vehicle:id,tVehicleNo',
                'suspenseIssues.employee:id,employeeId,employeeName',
                'suspenseIssues.accountLedgerName:id,name',
                'suspenseIssues.bank:id,name',
                'vehicleInfo:id,tVehicleNo,numberPlate',
                'driverInfo:id,employeeId,employeeName',
                'helperInfo:id,employeeId,employeeName',
                'customerInfo:id,tradeName,dealerCode,phone',
                'unit:id,name',
                'creator:id,name',
                'approver:id,name',
                'incomes',
                'expenses',
                'fuels',
            ])->loadSum('incomes as sum_income_amount', 'income_amount')
              ->loadSum('expenses as sum_expense_amount', 'amount')
              ->loadSum('supplierBills as sum_supplier_amount', 'amount')
              ->loadSum('suspenseIssues as sum_advance_amount', 'advance_amount')
              ->loadSum('customerBills as sum_customer_bill_amount', 'amount')
              ->loadSum('tripFuelDetails as sum_trip_fuel_qty', 'fuel_qty')
              ->loadSum('tripFuelDetails as sum_trip_fuel_amount', 'total_amount')
        );

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

//supplierBill add+delete
public function addSupplierBills(Request $r, $trip)
{
    DB::beginTransaction();
    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        // validate (add + delete)
        $r->validate([
            'vehicleId'                   => 'nullable|integer',

            // add list
            'suppliers'                   => 'nullable|array',
            'suppliers.*.supplierId'      => 'required|integer',
            'suppliers.*.accountLedgerId' => 'required|integer', // head_id
            'suppliers.*.voucher_number'  => 'required|string|max:128',
            'suppliers.*.date'            => 'required|date',
            'suppliers.*.amount'          => 'required|numeric|min:0',
            'suppliers.*.note'            => 'nullable|string',

            // delete ids
            'deleteBillIds'               => 'nullable|array',
            'deleteBillIds.*'             => 'integer',
        ]);

        //
        $suppliers = $r->input('suppliers', []);
        $suppliers = is_array($suppliers) ? $suppliers : [];

        $deleteIds = $r->input('deleteBillIds', []);
        $deleteIds = is_array($deleteIds) ? $deleteIds : [$deleteIds];
        $deleteIds = array_values(array_filter($deleteIds, fn($v) => $v !== '' && $v !== null));

        //
        if (count($suppliers) === 0 && count($deleteIds) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide suppliers (to add) or deleteBillIds (to delete).'
            ], 422);
        }

        //
        if ($r->filled('vehicleId')) {
            $tripModel->update([
                'vehicleId'  => $r->vehicleId,
                'updatedBy'  => auth()->id(),
            ]);
        }

        //  DELETE by ids
        $deletedCount = 0;
        if (count($deleteIds)) {
            $deletedCount = DB::table('trip_supplier_bills')
                ->where('trip_id', $tripModel->id)
                ->whereIn('id', $deleteIds)
                // optional: only pending delete allow
                ->where('status', 'pending')
                ->delete();
        }

        //  ADD
        $now = now();
        $rows = [];

        foreach ($suppliers as $s) {
            $rows[] = [
                'trip_id'        => $tripModel->id,
                'supplierId'     => (int) $s['supplierId'],
                'head_id'        => (int) $s['accountLedgerId'],
                'date'           => Carbon::parse($s['date'])->toDateString(),
                'voucher_number' => $s['voucher_number'],
                'amount'         => (float) $s['amount'],
                'note'           => $s['note'] ?? null,
                'cr_by'          => auth()->id(),
                'status'         => 'pending',
                'created_at'     => $now,
                'updated_at'     => $now,
            ];
        }

        $inserted = collect();

        if (count($rows)) {
            DB::table('trip_supplier_bills')->insert($rows);

            $inserted = DB::table('trip_supplier_bills')
                ->where('trip_id', $tripModel->id)
                ->orderByDesc('id')
                ->limit(count($rows))
                ->get()
                ->reverse()
                ->values();
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Supplier bills added successfully.',
            'data' => [
                'tripId'        => $tripModel->id,
                'vehicleId'     => $tripModel->vehicleId,
                'suppliers'     => $inserted,
                'deletedCount'  => $deletedCount,
                'deletedBillIds'=> $deleteIds,
            ]
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function updateSupplierBillByTripSupplier0Single(Request $r)
{
    DB::beginTransaction();

    try {
        $r->validate([
            'tripId'          => 'required|integer',
            'id'              => 'required|integer',
            'supplierId'      => 'required|integer',
            'accountLedgerId' => 'required|integer',
            'voucher_number'  => 'required|string|max:128',
            'date'            => 'required|date',
            'amount'          => 'required|numeric|min:0',
            'note'            => 'nullable|string',
        ]);

        $tripId        = (int) $r->tripId;
        $billId        = (int) $r->id;
        $newSupplierId = (int) $r->supplierId;

        DB::table('t_trips')->where('id', $tripId)->lockForUpdate()->first();

        $bill = DB::table('trip_supplier_bills')
            ->where('id', $billId)
            ->where('trip_id', $tripId)
            ->lockForUpdate()
            ->first();

        if (!$bill) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Supplier bill not found for this trip + id (no insert allowed).'
            ], 404);
        }

        DB::table('trip_supplier_bills')
            ->where('id', $billId)
            ->where('trip_id', $tripId)
            ->update([
                'supplierId'     => $newSupplierId,
                'head_id'        => (int) $r->accountLedgerId,
                'voucher_number' => $r->voucher_number,
                'date'           => Carbon::parse($r->date)->toDateString(),
                'amount'         => (float) $r->amount,
                'note'           => $r->note ?? null,
                'updated_at'     => now(),
            ]);

        DB::commit();

        $updated = DB::table('trip_supplier_bills')->where('id', $billId)->first();

        return response()->json([
            'success' => true,
            'message' => 'Supplier bill updated successfully.',
            'data' => [
                'tripId'       => $tripId,
                'supplierId'   => $newSupplierId,
                'supplierBill' => $updated,
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function updateSupplierBillByTripSupplier(Request $r)
{
    DB::beginTransaction();

    try {
        $items = $r->input('items');

        if (!is_array($items)) {
            $items = [$r->all()];
        }

        if (empty($items)) {
            return response()->json([
                'success' => false,
                'message' => 'No data found.'
            ], 422);
        }

        $updatedRows = [];

        foreach ($items as $i => $it) {

            $need = ['tripId','id','supplierId','accountLedgerId','voucher_number','date','amount'];
            foreach ($need as $k) {
                if (!isset($it[$k]) || $it[$k] === '') {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Item #".($i+1).": missing {$k}"
                    ], 422);
                }
            }

            $tripId = (int) $it['tripId'];
            $billId = (int) $it['id'];

            DB::table('t_trips')->where('id', $tripId)->lockForUpdate()->first();

            $bill = DB::table('trip_supplier_bills')
                ->where('id', $billId)
                ->where('trip_id', $tripId)
                ->lockForUpdate()
                ->first();

            if (!$bill) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => "Item #".($i+1).": Supplier bill not found for tripId={$tripId}, id={$billId}."
                ], 404);
            }

            DB::table('trip_supplier_bills')
                ->where('id', $billId)
                ->where('trip_id', $tripId)
                ->update([
                    'supplierId'     => (int) $it['supplierId'],
                    'head_id'        => (int) $it['accountLedgerId'],
                    'voucher_number' => $it['voucher_number'],
                    'date'           => Carbon::parse($it['date'])->toDateString(),
                    'amount'         => (float) $it['amount'],
                    'note'           => $it['note'] ?? null,
                    'updated_at'     => now(),
                ]);

            $updatedRows[] = DB::table('trip_supplier_bills')->where('id', $billId)->first();
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => count($updatedRows) === 1
                ? 'Supplier bill updated successfully.'
                : 'Supplier bills updated successfully.',
            'data' => $updatedRows
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function deleteSupplierBill($trip, $bill)
{
    $deleted = DB::table('trip_supplier_bills')
        ->where('id', $bill)
        ->where('trip_id', $trip)
        ->delete();

    if ($deleted === 0) {
        return response()->json(['success' => false, 'message' => 'Supplier bill not found.'], 404);
    }

    return response()->json(['success' => true, 'message' => 'Supplier bill deleted.']);
}

//customer bill add + delete

public function addCustomerBills(Request $r, $trip = null)
{
    DB::beginTransaction();

    try {
        $tripId = $trip ?? $r->input('tripId');

        $r->validate([
            'tripId' => 'nullable|integer',
            'customerId' => 'nullable|integer',

            'referenceName' => 'nullable|string|max:190',
            'referencePhone' => 'nullable|string|max:50',
            'tripType' => 'nullable|string|max:50',
            'loadPointIds' => 'nullable|array',
            'loadPointIds.*' => 'integer',
            'unloadPointIds' => 'nullable|array',
            'unloadPointIds.*' => 'integer',
            'note' => 'nullable|string',

            'ClientBill' => 'nullable|array',
            'ClientBill.*.id' => 'nullable|integer', // দিলে update করবে
            'ClientBill.*.customerId' => 'nullable|integer',
            'ClientBill.*.head_id' => 'required|integer',
            'ClientBill.*.date' => 'required|date',
            'ClientBill.*.voucher_number' => 'required|string|max:64',
            'ClientBill.*.phone' => 'nullable|string|max:50',
            'ClientBill.*.amount' => 'required|numeric|min:0',
            'ClientBill.*.note' => 'nullable|string',

            'deleteBillIds' => 'nullable|array',
            'deleteBillIds.*' => 'integer',
        ]);

        $tripModel = TTrip::lockForUpdate()->find($tripId);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        $bills = $r->input('ClientBill', []);
        $bills = is_array($bills) ? $bills : [];

        $deleteIds = $r->input('deleteBillIds', []);
        $deleteIds = is_array($deleteIds) ? $deleteIds : [$deleteIds];
        $deleteIds = array_values(array_filter($deleteIds, fn($v) => $v !== '' && $v !== null));

        if (count($bills) === 0 && count($deleteIds) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide ClientBill or deleteBillIds.'
            ], 422);
        }

        $now = now();

        $commonLoadPointIds = $r->filled('loadPointIds')
            ? json_encode(array_values($r->input('loadPointIds')))
            : null;

        $commonUnloadPointIds = $r->filled('unloadPointIds')
            ? json_encode(array_values($r->input('unloadPointIds')))
            : null;

        // DELETE
        $deletedCount = 0;
        if (count($deleteIds)) {
            $deletedCount = DB::table('trip_customer_bills')
                ->where('trip_id', $tripModel->id)
                ->whereIn('id', $deleteIds)
                ->where('status', 'pending')
                ->delete();
        }

        $inserted = [];
        $updated = [];

        foreach ($bills as $index => $b) {
            $customerId = $b['customerId'] ?? $r->input('customerId');

            if (!$customerId) {
                throw ValidationException::withMessages([
                    "ClientBill.$index.customerId" => ['customerId is required either at top level or inside ClientBill item.']
                ]);
            }

            $billData = [
                'trip_id'        => $tripModel->id,
                'customer_id'    => (int) $customerId,
                'head_id'        => (int) $b['head_id'],
                'date'           => Carbon::parse($b['date'])->toDateString(),
                'voucher_number' => $b['voucher_number'],
                'amount'         => (float) $b['amount'],
                'note'           => $b['note'] ?? $r->input('note'),
                'tripType'       => $r->input('tripType'),
                'phoneNumber'    => $b['phone'] ?? $r->input('referencePhone'),
                'loadPointIds'   => $commonLoadPointIds,
                'unloadPointIds' => $commonUnloadPointIds,
                'referenceName'  => $r->input('referenceName'),
                'updated_at'     => $now,
            ];

            // UPDATE
            if (!empty($b['id'])) {
                $existing = DB::table('trip_customer_bills')
                    ->where('id', $b['id'])
                    ->where('trip_id', $tripModel->id)
                    ->first();
        $billData = [
            'trip_id'        => $tripModel->id,
            'customer_id'    => (int) $customerId,
            'head_id'        => (int) $b['head_id'],
            'date'           => Carbon::parse($b['date'])->toDateString(),
            'voucher_number' => $b['voucher_number'],
            'amount'         => (float) $b['amount'],
            'note'           => $b['note'] ?? $r->input('note'),
            'tripType'       => $r->input('tripType'),
            'phoneNumber'    => $r->input('referencePhone'),
            'loadPointIds'   => $commonLoadPointIds,
            'unloadPointIds' => $commonUnloadPointIds,
            'referenceName'  => $r->input('referenceName'),
            'updated_at'     => $now,
        ];

                if (!$existing) {
                    throw ValidationException::withMessages([
                        "ClientBill.$index.id" => ['Bill not found for update.']
                    ]);
                }

                DB::table('trip_customer_bills')
                    ->where('id', $b['id'])
                    ->where('trip_id', $tripModel->id)
                    ->update($billData);

                $updated[] = array_merge(['id' => $b['id']], $billData);
            }
            // INSERT
            else {
                $row = array_merge($billData, [
                    'cr_by'      => auth()->id(),
                    'status'     => 'pending',
                    'created_at' => $now,
                ]);

                $newId = DB::table('trip_customer_bills')->insertGetId($row);
                $inserted[] = array_merge(['id' => $newId], $row);
            }
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Customer bills processed successfully.',
            'data' => [
                'tripId'         => $tripModel->id,
                'insertedBills'  => $inserted,
                'updatedBills'   => $updated,
                'deletedCount'   => $deletedCount,
                'deletedBillIds' => $deleteIds,
            ],
        ], 200);

    } catch (ValidationException $e) {
        DB::rollBack();
        throw $e;
    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function deleteCustomerBillsByTripCustomer(Request $r)
{
    DB::beginTransaction();

    try {
        $r->validate([
            'tripId'     => 'required|integer|exists:t_trips,id',
            'customerId' => 'required|integer',
        ]);

        $tripModel = TTrip::lockForUpdate()->find($r->tripId);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        $billQuery = DB::table('trip_customer_bills')
            ->where('trip_id', $tripModel->id)
            ->where('customer_id', $r->customerId);

        $billIds = (clone $billQuery)->pluck('id')->toArray();

        if (count($billIds) === 0) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'This customer has no bills in this trip.'
            ], 404);
        }

        $deletedCount = (clone $billQuery)->delete();

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Customer bills deleted successfully.',
            'data' => [
                'tripId'       => (int) $r->tripId,
                'customerId'   => (int) $r->customerId,
                'deletedCount' => $deletedCount,
                'deletedBillIds' => $billIds,
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}
public function updateCustomerBills(Request $r, $trip)
{
    DB::beginTransaction();
    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        $r->validate([
            'vehicleId'       => 'nullable|integer',
            'customerId'      => 'required|integer',
            'customerName'    => 'nullable|string|max:128',
            'referencePhone'  => 'nullable|string|max:32',

            'clintBill'                 => 'nullable|array',
            'clintBill.*.id'            => 'required_with:clintBill|integer',
            'clintBill.*.customerId'    => 'required_with:clintBill|integer',
            'clintBill.*.voucherNumber' => 'required_with:clintBill|string|max:128',
            'clintBill.*.date'          => 'required_with:clintBill|date',
            'clintBill.*.billType'      => 'required_with:clintBill|integer',
            'clintBill.*.amount'        => 'required_with:clintBill|numeric|min:0',
            'clintBill.*.note'          => 'nullable|string',
            'clintBill.*.status'        => 'nullable|string|in:pending,approved,declined',
        ]);


        $tripModel->update([
            'vehicleId'       => $r->vehicleId ?? $tripModel->vehicleId,
            'customerId'      => $r->customerId,
            'customerName'    => $r->customerName,
            'referencePhone'  => $r->referencePhone,
            'updatedBy'       => auth()->id(),
        ]);

        if (is_array($r->clintBill) && count($r->clintBill) > 0) {
            foreach ($r->clintBill as $b) {
                $affected = DB::table('trip_customer_bills')
                    ->where('id', $b['id'])
                    ->where('trip_id', $tripModel->id)
                    ->update([
                        'customer_id'    => (int) $b['customerId'],
                        'head_id'        => (int) $b['billType'],
                        'date'           => Carbon::parse($b['date'])->toDateString(),
                        'voucher_number' => $b['voucherNumber'],
                        'amount'         => (float) $b['amount'],
                        'note'           => $b['note'] ?? null,
                        'status'         => $b['status'] ?? 'pending',
                        'app_by'         => auth()->id(),
                        'updated_at'     => now(),
                    ]);

                if ($affected === 0) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Customer bill not found for this trip. bill_id={$b['id']} (no insert allowed)."
                    ], 404);
                }
            }
        }

        DB::commit();

        $targetCustomerId = (int) $r->customerId;

        $bills = TripCustomerBill::where('trip_id', $tripModel->id)
            ->where('customer_id', $targetCustomerId)
            ->orderBy('id', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Customer info & bills updated successfully.',
            'data' => [
                'tripId'         => $tripModel->id,
                'vehicleId'      => $tripModel->vehicleId,
                'customerId'     => $targetCustomerId,
                'customerName'   => $tripModel->customerName,
                'referencePhone' => $tripModel->referencePhone,
                'clintBill'      => $bills,
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function deleteCustomerBill($trip, $bill)
{
    $deleted = DB::table('trip_customer_bills')
        ->where('id', $bill)
        ->where('trip_id', $trip)
        ->delete();

    if ($deleted === 0) {
        return response()->json(['success' => false, 'message' => 'Customer bill not found.'], 404);
    }

    return response()->json(['success' => true, 'message' => 'Customer bill deleted.']);
}

// primary update
public function updatePrimaryInfo(Request $r, $trip)
{
    DB::beginTransaction();
    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {

            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

          // trip delivered not updated
          if (strtolower((string) $tripModel->status) === 'delivered') {
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Delivered trip cannot be updated.'
            ], 403);
        }


        $r->validate([
            'vehicleId' => 'nullable|integer',

            'tripData'  => 'required|array',
            'tripData.tripType'  => 'required|string|max:64',
            'tripData.tripTitle' => 'required|string|max:255',

            'tripData.OrderNumber' => 'nullable|string|max:64',
            'tripData.challan_bill_invoice_number' => 'nullable|string|max:64',

            'tripData.load_date'   => 'required|date',
            'tripData.unload_date' => 'nullable|date',

            'tripData.load_point'      => 'nullable|array',
            'tripData.load_point.*'    => 'integer',
            'tripData.unload_point'    => 'nullable|array',
            'tripData.unload_point.*'  => 'integer',

            'tripData.TripSusAmount' => 'nullable|numeric|min:0',
            'tripData.note'          => 'nullable|string',
        ]);

        $unloadDateTime = $tripModel->unloadDateTime;

        if ($r->filled('tripData.unload_date')) {
            $unloadDateTime = Carbon::parse($r->input('tripData.unload_date'));
        }

        $tripModel->update([
            'vehicleId' => $r->vehicleId ?? $tripModel->vehicleId,

            'tripType'  => $r->input('tripData.tripType'),
            'tripTitle' => $r->input('tripData.tripTitle'),

            'orderNo'       => $r->input('tripData.OrderNumber'),
            'challanNumber' => $r->input('tripData.challan_bill_invoice_number'),

            'startDateTime'  => Carbon::parse($r->input('tripData.load_date')),
            // 'unloadDateTime' => Carbon::parse($r->input('tripData.unload_date')),
            'unloadDateTime' => $unloadDateTime,


            'loadPointIds'   => $r->input('tripData.load_point', []),
            'unloadPointIds' => $r->input('tripData.unload_point', []),

            'tripSuspensAmount' => $r->input('tripData.TripSusAmount', 0),

            'note'      => $r->input('tripData.note'),
            'updatedBy' => auth()->id(),
        ]);

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Primary info updated successfully.',
            'data' => [
                'tripId'    => $tripModel->id,
                'vehicleId' => $tripModel->vehicleId,
                'tripData'  => [
                    'tripType'  => $tripModel->tripType,
                    'tripTitle' => $tripModel->tripTitle,
                    'OrderNumber' => $tripModel->orderNo,
                    'challan_bill_invoice_number' => $tripModel->challanNumber,
                    'load_date'   => optional($tripModel->startDateTime)->toISOString(),
                    'unload_date' => optional($tripModel->unloadDateTime)->toISOString(),
                    'load_point'  => $tripModel->loadPointIds ?? [],
                    'unload_point'=> $tripModel->unloadPointIds ?? [],
                    'TripSusAmount' => (string) ($tripModel->tripSuspensAmount ?? 0),
                    'note' => $tripModel->note,
                ]
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

// vehicle update
public function updateVehicleInfo(Request $r, $trip)
{
    DB::beginTransaction();
    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

       // status delivered not updated
        if ($blocked = $this->blockIfDelivered($tripModel)) {
            DB::rollBack();
            return $blocked;
        }
       //

        $r->validate([
            'vehicleId'          => 'nullable|integer',
            'vehicleArrangement' => 'required|string|in:ownVehicle,fromMarket',

            'odometerStart'      => 'nullable|numeric|min:0',
            'odometerEnd'        => 'nullable|numeric|min:0',

            'driverId'           => 'nullable|integer',
            'helperId'           => 'nullable|integer',

            'outsideVehicleType' => 'nullable|string|max:190',
            'outsideVehicleSize' => 'nullable|string|max:190',
            'outsideDriverInfo'  => 'nullable|string|max:255',
            'outsideHelperInfo'  => 'nullable|string|max:255',
        ]);

        $odometerStart = $r->odometerStart === '' ? null : $r->odometerStart;
        $odometerEnd   = $r->odometerEnd === '' ? null : $r->odometerEnd;

        $driverId = $r->driverId === '' ? null : $r->driverId;
        $helperId = $r->helperId === '' ? null : $r->helperId;

        $vehicleId = $r->vehicleId === '' ? null : $r->vehicleId;

        if ($odometerStart !== null && $odometerEnd !== null && (float)$odometerEnd < (float)$odometerStart) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'odometerEnd cannot be less than odometerStart.'
            ], 422);
        }

        // suspense issue approved driver not updated
        if ((int) $tripModel->driverId !== (int) $driverId) {
            $hasApprovedSuspense = DB::table('trip_suspense_issues')
                ->where('trip_id', $tripModel->id)
                ->whereRaw('LOWER(TRIM(status)) = ?', ['approved'])
                ->exists();

            if ($hasApprovedSuspense) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Driver cannot be changed because suspense issue is already approved for this trip.'
                ], 422);
            }
        }

         // driver change to driver ledger find and account_head update for trip_suspense_issues
         $driverLedgerId = null;
         if (!empty($driverId)) {
             $driverLedger = AccountLedgerName::where('partyId', $driverId)
                 ->where('partyType', 'E')
                 ->first();

             if (!$driverLedger) {
                 DB::rollBack();
                 return response()->json([
                     'success' => false,
                     'message' => 'Selected driver ledger was not found in account_ledger_name.'
                 ], 422);
             }

             $driverLedgerId = $driverLedger->id;
         }

        $tripModel->update([
            'vehicleId'          => $vehicleId,
            'vehicleArrangement' => $r->vehicleArrangement,

            'odometerStart' => $odometerStart,
            'odometerEnd'   => $odometerEnd,

            'driverId' => $driverId,
            'helperId' => $helperId,

            'outsideVehicleType' => $r->outsideVehicleType ?: null,
            'outsideVehicleSize' => $r->outsideVehicleSize ?: null,
            'outsideDriverInfo'  => $r->outsideDriverInfo ?: null,
            'outsideHelperInfo'  => $r->outsideHelperInfo ?: null,

            'updatedBy' => auth()->id(),
        ]);

        // =========================
        // Added sync related tables
        // =========================
        $now = now();

        $tripSuspenseUpdateData = [
            'driver_id'  => $driverId,
            'vehicle_id' => $vehicleId,
            'updated_at' => $now,
        ];

        // driver update wise account_head update
        if (!empty($driverLedgerId)) {
            $tripSuspenseUpdateData['account_head'] = $driverLedgerId;
        }

        $tripSuspenseUpdated = DB::table('trip_suspense_issues')
            ->where('trip_id', $tripModel->id)
            ->update($tripSuspenseUpdateData);

        $tripExpensesUpdated = DB::table('trip_expenses')
            ->where('trip_id', $tripModel->id)
            ->update([
                'driver_id'  => $driverId,
                'vehicle_id' => $vehicleId,
                'updated_at' => $now,
            ]);

        $tripFuelDetailsUpdated = DB::table('trip_fuel_details')
            ->where('trip_id', $tripModel->id)
            ->update([
                'driver_id'  => $driverId,
                'vehicle_id' => $vehicleId,
                'updated_at' => $now,
            ]);

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Vehicle info updated successfully.',
            'data' => [
                'tripId' => $tripModel->id,
                'vehicleId' => $tripModel->vehicleId,
                'vehicleArrangement' => $tripModel->vehicleArrangement,
                'odometerStart' => $tripModel->odometerStart,
                'odometerEnd'   => $tripModel->odometerEnd,
                'driverId' => $tripModel->driverId,
                'helperId' => $tripModel->helperId,
                'outsideVehicleType' => $tripModel->outsideVehicleType,
                'outsideVehicleSize' => $tripModel->outsideVehicleSize,
                'outsideDriverInfo'  => $tripModel->outsideDriverInfo,
                'outsideHelperInfo'  => $tripModel->outsideHelperInfo,

                // optional debug
                'sync_summary' => [
                    'trip_suspense_issues' => $tripSuspenseUpdated,
                    'trip_expenses'        => $tripExpensesUpdated,
                    'trip_fuel_details'    => $tripFuelDetailsUpdated,
                ]
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}


// suspense issue
public function updateSuspenseIssue(Request $r, $trip, $issue)
{
$r->validate([
    'advance_amount' => 'required|numeric',
    'payment_method' => 'nullable|string|max:32',
    'issue_date' => 'nullable|date',
    'account_head' => 'nullable|integer',
    'purpose' => 'nullable|string',
    'status' => 'nullable|string|in:pending,approved,declined,paid',
]);

$affected = DB::table('trip_suspense_issues')
    ->where('id', $issue)
    ->where('trip_id', $trip)
    ->update([
        'advance_amount' => $r->advance_amount,
        'payment_method' => $r->payment_method ?? 'cash',
        'issue_date'     => $r->issue_date ? Carbon::parse($r->issue_date) : now(),
        'account_head'   => $r->account_head,
        'purpose'        => $r->purpose,
        'app_by'         => auth()->id(),
        'status'         => $r->status ?? 'pending',
        'updated_at'     => now(),
    ]);

if ($affected === 0) {
    return response()->json([
        'success' => false,
        'message' => 'Suspense issue not found for this trip (no insert allowed).'
    ], 404);
}

return response()->json(['success' => true, 'message' => 'Suspense issue updated.']);
}

// expense  add+delete

public function addExpenses(Request $r, $trip)
{
    DB::beginTransaction();
    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        $r->validate([
            'expenses'                   => 'nullable|array',
            'expenses.*.id'              => 'nullable|integer',
            'expenses.*.type'            => 'nullable|string|in:new,edit',

            'expenses.*.paymentMethod'   => 'nullable|string|max:32',
            'expenses.*.paymentHead'     => 'nullable|integer',
            'expenses.*.voucherNumber'   => 'nullable|string|max:64',
            'expenses.*.expenseHead'     => 'required|integer',
            'expenses.*.subHead'         => 'nullable',
            'expenses.*.date'            => 'required|date',
            'expenses.*.amount'          => 'required|numeric|min:0',
            'expenses.*.note'            => 'nullable|string',

            'deleteExpenseIds'           => 'nullable|array',
            'deleteExpenseIds.*'         => 'integer',
        ]);

        $expenses = $r->input('expenses', []);
        $expenses = is_array($expenses) ? $expenses : [];

        $deleteIds = $r->input('deleteExpenseIds', []);
        $deleteIds = is_array($deleteIds) ? $deleteIds : [$deleteIds];
        $deleteIds = array_values(array_filter($deleteIds, fn($v) => $v !== '' && $v !== null));

        if (count($expenses) === 0 && count($deleteIds) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide expenses (new/edit) or deleteExpenseIds.'
            ], 422);
        }

        $deletedCount = 0;
        if (count($deleteIds)) {
            $deletedCount = DB::table('trip_expenses')
                ->where('trip_id', $tripModel->id)
                ->whereIn('id', $deleteIds)
                ->where('status', 'pending')
                ->delete();
        }

        $now = now();
        $defaultDriverId  = $tripModel->driverId ?? null;
        $defaultVehicleId = $tripModel->vehicleId ?? null;

        $insertedIds = [];
        $updatedIds  = [];
        $updatedCount = 0;

        foreach ($expenses as $e) {
            $rowType = strtolower((string)($e['type'] ?? 'new'));

            $payload = [
                'trip_id'         => $tripModel->id,
                'expense_head_id' => (int) $e['expenseHead'],
                'driver_id'       => $defaultDriverId,
                'vehicle_id'      => $defaultVehicleId,
                'date'            => Carbon::parse($e['date'])->toDateString(),
                'amount'          => (float) $e['amount'],
                'payment_method'  => $e['paymentMethod'] ?? null,
                'paymentHead_id' => (int) $e['paymentHead'] ?? null,
                'voucher_number'  => $e['voucherNumber'] ?? null,
                'note'            => $e['note'] ?? null,
                'updated_at'      => $now,
            ];

            if ($rowType === 'edit') {
                if (empty($e['id'])) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'Expense id is required when type is edit.'
                    ], 422);
                }

                $affected = DB::table('trip_expenses')
                    ->where('trip_id', $tripModel->id)
                    ->where('id', (int) $e['id'])
                    ->where('status', 'pending')
                    ->update($payload);

                if ($affected > 0) {
                    $updatedCount += $affected;
                    $updatedIds[] = (int) $e['id'];
                }
            } else {

                // only create/new row voucher auto generate
                $rawVoucherNumber = $e['voucherNumber'] ?? null;
                $voucherNumber = $rawVoucherNumber;

                if (
                    $voucherNumber === null ||
                    $voucherNumber === '' ||
                    $voucherNumber === 0 ||
                    $voucherNumber === '0'
                ) {
                    $nextId = ((int) DB::table('trip_expenses')->max('id')) + 1;
                    $voucherNumber = 'TV' . date('y') . date('m') . str_pad($nextId, 2, '0', STR_PAD_LEFT);
                }

                $newId = DB::table('trip_expenses')->insertGetId([
                    ...$payload,
                    'voucher_number' => $voucherNumber,
                    'cr_by'      => auth()->id(),
                    'status'     => 'pending',
                    'created_at' => $now,
                ]);

                $insertedIds[] = $newId;
            }
        }

        DB::commit();

        $inserted = collect();
        if (count($insertedIds)) {
            $inserted = DB::table('trip_expenses')
                ->where('trip_id', $tripModel->id)
                ->whereIn('id', $insertedIds)
                ->orderBy('id')
                ->get()
                ->map(function ($x) {
                    return [
                        'id'            => $x->id,
                        'type'          => 'new',
                        'paymentMethod' => $x->payment_method ?? '',
                        'paymentHead'   => (int) $x->paymentHead_id,
                        'voucherNumber' => $x->voucher_number ?? '',
                        'expenseHead'   => (int) $x->expense_head_id,
                        'subHead'       => '',
                        'date'          => $x->date,
                        'amount'        => (string) $x->amount,
                        'note'          => $x->note ?? '',
                    ];
                })
                ->values();
        }

        $updated = collect();
        if (count($updatedIds)) {
            $updated = DB::table('trip_expenses')
                ->where('trip_id', $tripModel->id)
                ->whereIn('id', $updatedIds)
                ->orderBy('id')
                ->get()
                ->map(function ($x) {
                    return [
                        'id'            => $x->id,
                        'type'          => 'edit',
                        'paymentMethod' => $x->payment_method ?? '',
                        'voucherNumber' => $x->voucher_number ?? '',
                        'expenseHead'   => (int) $x->expense_head_id,
                        'subHead'       => '',
                        'date'          => $x->date,
                        'amount'        => (string) $x->amount,
                        'note'          => $x->note ?? '',
                    ];
                })
                ->values();
        }

        return response()->json([
            'success' => true,
            'message' => 'Expenses processed successfully.',
            'data' => [
                'tripId'            => $tripModel->id,
                'insertedExpenses'  => $inserted,
                'updatedExpenses'   => $updated,
                'updatedCount'      => $updatedCount,
                'deletedCount'      => $deletedCount,
                'deletedExpenseIds' => $deleteIds,
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

// expense update
public function updateExpenses(Request $r, $trip)
{
    DB::beginTransaction();
    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        // validate
        $r->validate([
            'expenses'                   => 'required|array|min:1',

            'expenses.*.id'              => 'required|integer',
            'expenses.*.paymentMethod'   => 'nullable|string|max:32',
            'expenses.*.paymentHead'     => 'nullable|integer',
            'expenses.*.voucherNumber'   => 'nullable|string|max:64',
            'expenses.*.expenseHead'     => 'required|integer',
            'expenses.*.subHead'         => 'nullable',
            'expenses.*.date'            => 'required|date',
            'expenses.*.amount'          => 'required|numeric|min:0',
            'expenses.*.note'            => 'nullable|string',
        ]);

        $now = now();
        $ids = [];

        foreach ($r->expenses as $e) {
            $id = (int) $e['id'];

            $affected = DB::table('trip_expenses')
                ->where('trip_id', $tripModel->id)
                ->where('id', $id)
                ->update([
                    'expense_head_id' => (int) $e['expenseHead'],
                    'date'            => Carbon::parse($e['date'])->toDateString(),
                    'amount'          => (float) $e['amount'],
                    'payment_method'  => $e['paymentMethod'] ?? null,
                    'paymentHead_id' => (int) $e['paymentHead'] ?? null,
                    'voucher_number'  => $e['voucherNumber'] ?? null,
                    'note'            => $e['note'] ?? null,
                    'updated_at'      => $now,
                ]);

            if (!$affected) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => "Expense not found for this trip (id: {$id})."
                ], 404);
            }

            $ids[] = $id;
        }

        DB::commit();

        //
        $updated = DB::table('trip_expenses')
            ->where('trip_id', $tripModel->id)
            ->whereIn('id', $ids)
            ->orderBy('id')
            ->get()
            ->map(function ($x) {
                return [
                    'id'            => $x->id,
                    'paymentMethod' => $x->payment_method ?? '',
                    'paymentHead'   => (int) $x->paymentHead_id,
                    'voucherNumber' => $x->voucher_number ?? '',
                    'expenseHead'   => (int) $x->expense_head_id,
                    'subHead'       => '',
                    'date'          => $x->date,
                    'amount'        => (string) $x->amount,
                    'note'          => $x->note ?? '',
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'message' => 'Expenses updated successfully.',
            'data' => [
                'tripId'   => $tripModel->id,
                'expenses' => $updated,
            ]
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

// fuel add+delete

public function addFuels(Request $r, $trip)
{
    DB::beginTransaction();

    try {
        $tripModel = TTrip::lockForUpdate()->find($trip);

        if (!$tripModel) {
            return response()->json([
                'success' => false,
                'message' => 'Trip not found.'
            ], 404);
        }

        // validate (issue_voucher optional)
        $r->validate([
            'fuels'                   => 'nullable|array',
            'fuels.*.fuel_name'       => 'required|integer|exists:t_fuels,id',
            'fuels.*.station_id'      => 'required|integer',
            'fuels.*.issue_date'      => 'required|date',
            'fuels.*.issue_type'      => 'required|string|max:50',
            'fuels.*.issue_voucher'   => 'nullable|string|max:64',
            'fuels.*.odometer'        => 'nullable|numeric|min:0',
            'fuels.*.quantity'        => 'required|numeric|min:0',
            'fuels.*.unit_price'      => 'required|numeric|min:0',
            'fuels.*.remarks'         => 'nullable|string',

            'deleteFuelIds'           => 'nullable|array',
            'deleteFuelIds.*'         => 'integer',
        ]);

        $fuels = $r->input('fuels', []);
        $fuels = is_array($fuels) ? $fuels : [];

        $deleteIds = $r->input('deleteFuelIds', []);
        $deleteIds = is_array($deleteIds) ? $deleteIds : [$deleteIds];
        $deleteIds = array_values(array_filter($deleteIds, fn($v) => $v !== '' && $v !== null));

        if (count($fuels) === 0 && count($deleteIds) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide fuels (to add) or deleteFuelIds (to delete).'
            ], 422);
        }

        //  DELETE (only pending)
        $deletedCount = 0;
        if (count($deleteIds)) {
            $deletedCount = DB::table('t_fuel_issues')
                ->where('trip_id', $tripModel->id)
                ->whereIn('id', $deleteIds)
                ->where('status', 'pending')
                ->delete();
        }

        // ADD
        $now  = now();
        $rows = [];

        foreach ($fuels as $idx => $f) {

            $qty   = (float) $f['quantity'];
            $price = (float) $f['unit_price'];

            //  issue_voucher fallback (NOT NULL safe)
            $issueVoucher = trim((string) ($f['issue_voucher'] ?? ''));
            if ($issueVoucher === '') {
                // trip voucher + serial => unique-ish
                $issueVoucher = ($tripModel->voucherNumber ?: ('TRIP-'.$tripModel->id))
                    . '-F' . str_pad((string)($idx + 1), 2, '0', STR_PAD_LEFT);
            }

            $rows[] = [
                'trip_id'        => $tripModel->id,
                'company_id'     => $tripModel->companyId,
                'vehicle_id'     => $tripModel->vehicleId,
                'driver_id'      => $tripModel->driverId,

                'fuel_name'      => $f['fuel_name'],
                'station_id'     => (int) $f['station_id'],
                'issue_date'     => Carbon::parse($f['issue_date'])->toDateString(),
                'issue_voucher'  => $issueVoucher,
                'issue_type'     => $f['issue_type'],
                'odometer'       => $f['odometer'] ?? null,
                'quantity'       => $qty,
                'unit_price'     => $price,

                'remarks'        => $f['remarks'] ?? null,
                'status'         => 'pending',
                'cr_by'          => auth()->id(),
                'created_at'     => $now,
                'updated_at'     => $now,
            ];
        }

        $inserted = collect();

        if (count($rows)) {
            DB::table('t_fuel_issues')->insert($rows);

            $inserted = DB::table('t_fuel_issues')
                ->where('trip_id', $tripModel->id)
                ->orderByDesc('id')
                ->limit(count($rows))
                ->get()
                ->reverse()
                ->values();
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Fuel issues added successfully.',
            'data' => [
                'tripId'         => $tripModel->id,
                'fuels'          => $inserted,
                'deletedCount'   => $deletedCount,
                'deletedFuelIds' => $deleteIds,
            ]
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}
// fuel update
public function updateFuelIssueByTrip(Request $r)
{
    DB::beginTransaction();

    try {
        $items = $r->input('items');

        if (!is_array($items)) {
            $items = [$r->all()];
        }

        if (empty($items)) {
            return response()->json([
                'success' => false,
                'message' => 'No data found.'
            ], 422);
        }

        $updatedRows = [];

        foreach ($items as $i => $it) {

            $need = ['tripId','id','fuel_name','station_id','issue_date','issue_type','quantity','unit_price'];
            foreach ($need as $k) {
                if (!isset($it[$k]) || $it[$k] === '') {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Item #".($i+1).": missing {$k}"
                    ], 422);
                }
            }

            $tripId = (int) $it['tripId'];
            $rowId  = (int) $it['id'];

            DB::table('t_trips')->where('id', $tripId)->lockForUpdate()->first();

            $fuel = DB::table('t_fuel_issues')
                ->where('id', $rowId)
                ->where('trip_id', $tripId)
                ->lockForUpdate()
                ->first();

            if (!$fuel) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => "Item #".($i+1).": Fuel issue not found for tripId={$tripId}, id={$rowId}."
                ], 404);
            }

            $qty   = (float) $it['quantity'];
            $price = (float) $it['unit_price'];



            DB::table('t_fuel_issues')
                ->where('id', $rowId)
                ->where('trip_id', $tripId)
                ->update([
                    'fuel_name'  => $it['fuel_name'],
                    'station_id' => (int) $it['station_id'],
                    'issue_date' => Carbon::parse($it['issue_date'])->toDateString(),
                    'issue_type' => $it['issue_type'],
                    'odometer'   => $it['odometer'] ?? null,
                    'quantity'   => $qty,
                    'unit_price' => $price,
                    'remarks'    => $it['remarks'] ?? null,
                    'updated_at' => now(),
                ]);

            $updatedRows[] = DB::table('t_fuel_issues')->where('id', $rowId)->first();
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => count($updatedRows) === 1
                ? 'Fuel issue updated successfully.'
                : 'Fuel issues updated successfully.',
            'data' => $updatedRows
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

// Oil Expense create,update,delete

public function oilExpenseAction(Request $request, $trip)
{
    DB::beginTransaction();

    try {
        $request->validate([
            'action' => 'required|in:create,update,delete',
            'id'     => 'nullable|integer',
        ]);

        $action = $request->action;

        // =========================
        // CREATE
        // =========================
        if ($action === 'create') {
            $request->validate([
                'vehicle_id' => 'required|integer',
                'driver_id'  => 'nullable|integer',
                'fuel_name'  => 'required|integer',
                'issue_date' => 'required|date',
                'quantity'   => 'required|numeric|min:0.01',
                'unit_price' => 'required|numeric|min:0',
                'odometer'   => 'nullable|numeric|min:0',
                'remarks'    => 'nullable|string',
                'status'     => 'nullable|string|max:30',
            ]);

            $tripFuelDetail = TripFuelDetail::create([
                // 'voucher_no'     => 'OFD-' . now()->format('YmdHis'),
                // 'voucher_no' => $request->voucher_no ?? null,
                'trip_id'        => $trip,
                'vehicle_id'     => $request->vehicle_id,
                'driver_id'      => $request->driver_id,
                'head_id'        => 567,
                'fuel_id'        => $request->fuel_name,
                'fuel_date'      => $request->issue_date,
                'fuel_qty'       => $request->quantity,
                'unit_price'     => $request->unit_price,
                'total_amount'   => (float) $request->quantity * (float) $request->unit_price,
                'odometer'       => $request->odometer,
                'source_type'    => 'external_pump',
                'payment_source' => 'outside_fuel',
                'note'           => $request->remarks,
                'crBy'           => auth()->id(),
                'status'         => $request->status ?? 'pending',
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Trip fuel detail created successfully',
                'action'  => 'create',
                'data'    => $tripFuelDetail,
            ], 201);
        }

        // =========================
        // UPDATE
        // =========================
        if ($action === 'update') {
            $request->validate([
                'id'         => 'required|integer',
                'vehicle_id' => 'required|integer',
                'driver_id'  => 'nullable|integer',
                'fuel_name'  => 'required|integer',
                'issue_date' => 'required|date',
                'quantity'   => 'required|numeric|min:0.01',
                'unit_price' => 'required|numeric|min:0',
                'odometer'   => 'nullable|numeric|min:0',
                'remarks'    => 'nullable|string',
                'status'     => 'nullable|string|max:30',
            ]);

            $tripFuelDetail = TripFuelDetail::where('trip_id', $trip)
                ->where('id', $request->id)
                ->first();

            if (!$tripFuelDetail) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Trip fuel detail not found for this trip',
                ], 404);
            }

            $tripFuelDetail->update([
                'vehicle_id'     => $request->vehicle_id,
                'driver_id'      => $request->driver_id,
                'head_id'        => 567,
                'fuel_id'        => $request->fuel_name,
                'fuel_date'      => $request->issue_date,
                'fuel_qty'       => $request->quantity,
                'unit_price'     => $request->unit_price,
                'total_amount'   => (float) $request->quantity * (float) $request->unit_price,
                'odometer'       => $request->odometer,
                'source_type'    => 'external_pump',
                'payment_source' => 'outside_fuel',
                'note'           => $request->remarks,
                'status'         => $request->status ?? $tripFuelDetail->status,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Trip fuel detail updated successfully',
                'action'  => 'update',
                'data'    => $tripFuelDetail,
            ], 200);
        }

        // =========================
        // DELETE
        // =========================
        if ($action === 'delete') {
            $request->validate([
                'id' => 'required|integer',
            ]);

            $tripFuelDetail = TripFuelDetail::where('trip_id', $trip)
                ->where('id', $request->id)
                ->first();

            if (!$tripFuelDetail) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Trip fuel detail not found for this trip',
                ], 404);
            }

            $tripFuelDetail->delete();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Trip fuel detail deleted successfully',
                'action'  => 'delete',
            ], 200);
        }

        DB::rollBack();
        return response()->json([
            'success' => false,
            'message' => 'Invalid action',
        ], 422);

    } catch (\Illuminate\Validation\ValidationException $e) {
        DB::rollBack();

        return response()->json([
            'success' => false,
            'message' => 'Validation failed',
            'errors'  => $e->errors(),
        ], 422);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}


// single by update------------------------------------------------
//points
public function updatePoint(Request $r, $trip, $point)
{
    $r->validate([
        'area_id' => 'required|integer',
        'point_type' => 'required|string|in:load,unload',
        'loadUnloadSequence' => 'nullable|integer',
        'reach_time' => 'nullable',
        'leave_time' => 'nullable',
        'note' => 'nullable|string',
        'status' => 'nullable|string|in:active,inactive',
    ]);

    $affected = DB::table('t_trip_points')
        ->where('id', $point)
        ->where('trip_id', $trip)
        ->update([
            'area_id'            => $r->area_id,
            'point_type'         => $r->point_type,
            'loadUnloadSequence' => $r->loadUnloadSequence,
            'reach_time'         => $r->reach_time ? Carbon::parse($r->reach_time) : null,
            'leave_time'         => $r->leave_time ? Carbon::parse($r->leave_time) : null,
            'note'               => $r->note,
            'app_by'              => auth()->id(),
            'status'             => $r->status ?? 'active',
            'updated_at'         => now(),
        ]);

    if ($affected === 0) {
        return response()->json([
            'success' => false,
            'message' => 'Point not found for this trip (no insert allowed).'
        ], 404);
    }

    return response()->json(['success' => true, 'message' => 'Trip point updated.']);
}

public function deletePoint($trip, $point)
{
    $deleted = DB::table('t_trip_points')
        ->where('id', $point)
        ->where('trip_id', $trip)
        ->delete();

    if ($deleted === 0) {
        return response()->json(['success' => false, 'message' => 'Point not found.'], 404);
    }

    return response()->json(['success' => true, 'message' => 'Point deleted.']);
}

//  Delete trip (soft delete)
public function destroy($id)
    {
        $trip = TTrip::findOrFail($id);
        $trip->delete();

        return response()->json(['message' => 'Trip deleted successfully']);
}

//  status trip

public function statusUpdateold(Request $request, $id)
{
    /*
     |--------------------------------------------------------------------------
     | Alias support
     |--------------------------------------------------------------------------
     | Frontend/Postman sometimes sends unloadDateTime/startDateTime.
     | Backend internally uses unload_date/load_date.
     */


    $newStatus = $request->input('status');

    $validator = Validator::make($request->all(), [
        'status'        => 'required|string|in:draft,booked,inTransit,delivered,cancelled,archived',
        'startDateTime'  => 'nullable|date',
        'unloadDateTime' => $newStatus === 'delivered' ? 'required|date' : 'nullable|date',
        'odometerStart' => 'nullable|numeric|min:0',
        'odometerEnd'   => $newStatus === 'delivered' ? 'required|numeric|min:0' : 'nullable|numeric|min:0',
        'note'          => 'nullable|string',
    ], [
        'unloadDateTime.required' => 'Unload date is required when status is delivered.',
        'odometerEnd.required' => 'Odometer end is required when status is delivered.',
    ]);

    if ($validator->fails()) {
        return response()->json([
            'success' => false,
            'message' => 'Validation failed.',
            'errors'  => $validator->errors(),
        ], 422);
    }

    try {
        $trip = app(TripStatusService::class)->updateStatus(
            $id,
            $validator->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Trip status updated successfully.',
            'data'    => new TTripResource($trip),
        ], 200);

    } catch (ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => collect($e->errors())->flatten()->first() ?: 'Validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (Throwable $e) {
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}
public function statusUpdate(Request $request, $id)
{
    /*
    |--------------------------------------------------------------------------
    | Alias support
    |--------------------------------------------------------------------------
    | Frontend sometimes sends snake_case: load_date, unload_date
    | Backend validator uses camelCase: startDateTime, unloadDateTime
    */

    $data = $request->all();

    $data['startDateTime'] = $data['startDateTime']
        ?? $data['load_date']
        ?? null;

    $data['unloadDateTime'] = $data['unloadDateTime']
        ?? $data['unload_date']
        ?? null;

    $newStatus = $data['status'] ?? null;

    $validator = Validator::make($data, [
        'status'         => 'required|string|in:draft,booked,inTransit,delivered,cancelled,archived',
        'startDateTime'  => 'nullable|date',
        'unloadDateTime' => $newStatus === 'delivered' ? 'required|date' : 'nullable|date',
        'odometerStart'  => 'nullable|numeric|min:0',
        'odometerEnd'    => $newStatus === 'delivered' ? 'required|numeric|min:0' : 'nullable|numeric|min:0',
        'note'           => 'nullable|string',
    ], [
        'unloadDateTime.required' => 'Unload date is required when status is delivered.',
        'odometerEnd.required'    => 'Odometer end is required when status is delivered.',
    ]);

    if ($validator->fails()) {
        return response()->json([
            'success' => false,
            'message' => 'Validation failed.',
            'errors'  => $validator->errors(),
        ], 422);
    }

    try {
        $validated = $validator->validated();

        /*
        |--------------------------------------------------------------------------
        | Optional: also pass snake_case to service if service uses load_date/unload_date
        |--------------------------------------------------------------------------
        */
        $validated['load_date'] = $validated['startDateTime'] ?? null;
        $validated['unload_date'] = $validated['unloadDateTime'] ?? null;

        $trip = app(TripStatusService::class)->updateStatus(
            $id,
            $validated
        );

        return response()->json([
            'success' => true,
            'message' => 'Trip status updated successfully.',
            'data'    => new TTripResource($trip),
        ], 200);

    } catch (ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => collect($e->errors())->flatten()->first() ?: 'Validation failed.',
            'errors'  => $e->errors(),
        ], 422);

    } catch (Throwable $e) {
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}
public function rawTrips()
{
    try {
        $trips = TTrip::query()
            ->select([
                'id',
                'tripTitle',
                'status',
                'startDateTime',
                'unloadDateTime',
                'driverId',
                'vehicleId',
                'vehicleNumber',
                'odometerStart',
                'odometerEnd',

            ])
            ->with([
                'driverInfo:employeeId,id,employeeName',
                'vehicleInfo:id,tVehicleNo,numberPlate',
            ])
            ->whereRaw("LOWER(COALESCE(status, '')) <> ?", ['cancelled'])
            ->orderByDesc('id')
            ->get();

        $data = $trips->map(function ($trip) {
            return [
                'id'        => $trip->id,
                'tripCode'  => $trip->trip_code,
                'tripTitle' => $trip->tripTitle,
                'status'    => $trip->status,
                'odometerStart'    => $trip->odometerStart,
                'odometerEnd'    => $trip->odometerEnd,

                'startDateTime'  => $trip->startDateTime,
                'unloadDateTime' => $trip->unloadDateTime,

                'driver' => [
                    'id'           => $trip->driverInfo?->id,
                    'employeeId'   => $trip->driverInfo?->employeeId,
                    'employeeName' => $trip->driverInfo?->employeeName,
                ],

                'vehicle' => [
                    'id'            => $trip->vehicleInfo?->id,
                    'tVehicleNo'    => $trip->vehicleInfo?->tVehicleNo,
                    'numberPlate'   => $trip->vehicleInfo?->numberPlate,
                ],
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Raw trip list loaded successfully.',
            'count'   => $data->count(),
            'data'    => $data,
        ]);

    } catch (\Throwable $e) {
        Log::error('Raw trip list API error', [
            'message' => $e->getMessage(),
            'line'    => $e->getLine(),
            'file'    => $e->getFile(),
        ]);

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Failed to load raw trip list.', 500);
    }
}

//
public function tripFuelDetailsOnly(Request $request)
{
    try {
        $makeIds = function ($value) {
            if ($value === null || $value === '') return [];

            $ids = is_array($value) ? $value : explode(',', (string) $value);

            return collect($ids)
                ->map(fn ($id) => trim((string) $id))
                ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
                ->map(fn ($id) => (int) $id)
                ->filter(fn ($id) => $id > 0)
                ->unique()
                ->values()
                ->all();
        };

        $q = DB::table('trip_fuel_details as tf')
            ->leftJoin('t_trips as t', 't.id', '=', 'tf.trip_id')
            ->leftJoin('account_ledger_name as al', 'al.id', '=', 'tf.fuel_id')
            ->leftJoin('t_vehicles as v', 'v.id', '=', 'tf.vehicle_id')
            ->leftJoin('sales_employees_flat as d', 'd.employeeId', '=', 'tf.driver_id')
            ->whereNull('tf.deleted_at')
            ->select([
                'tf.id',
                'tf.trip_id',
                'tf.vehicle_id',
                'tf.driver_id',
                'tf.fuel_id as head_id',
                'tf.fuel_date',
                'tf.voucher_no',
                'tf.fuel_qty',
                'tf.unit_price',
                'tf.total_amount',
                'tf.odometer',
                'tf.source_type',
                'tf.payment_source',
                'tf.note',
                'tf.status',
                'tf.crBy',
                'tf.appBy',

                't.tripTitle',
                't.status as trip_status',
                't.startDateTime',
                't.unloadDateTime',

                'al.name as account_head_name',

                'v.tVehicleNo',
                'v.numberPlate',

                'd.employeeId',
                'd.employeeName',
            ]);

        if ($request->filled('trip_id')) {
            $q->where('tf.trip_id', $request->trip_id);
        }

        if ($request->filled('head_id')) {
            $q->where('tf.fuel_id', $request->head_id);
        }

        $driverIds = $makeIds($request->driver_id);
        if (!empty($driverIds)) {
            $q->whereIn('tf.driver_id', $driverIds);
        }

        $vehicleIds = $makeIds($request->vehicle_id);
        if (!empty($vehicleIds)) {
            $q->whereIn('tf.vehicle_id', $vehicleIds);
        }

        if ($request->filled('start_date')) {
            $q->whereDate('tf.fuel_date', '>=', $request->start_date);
        }

        if ($request->filled('end_date')) {
            $q->whereDate('tf.fuel_date', '<=', $request->end_date);
        }

        $statusBaseQuery = clone $q;

        $statusCounts = DB::query()
            ->fromSub($statusBaseQuery, 'x')
            ->select('status')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($v) => (int) $v)
            ->toArray();

        $tripFuelTotalStatus = [
            'all' => array_sum($statusCounts),
            'pending' => $statusCounts['pending'] ?? 0,
            'approved' => $statusCounts['approved'] ?? 0,
            'declined' => $statusCounts['declined'] ?? 0,
            'valid' => $statusCounts['valid'] ?? 0,
        ];

        $totalQuery = clone $q;

        $totalRow = DB::query()
            ->fromSub($totalQuery, 'x')
            ->selectRaw('
                COALESCE(SUM(fuel_qty), 0) as total_fuel_qty,
                COALESCE(SUM(total_amount), 0) as total_amount
            ')
            ->first();

        if ($request->filled('status')) {
            $q->where('tf.status', $request->status);
        }

        $limit = (int) ($request->limit ?? 100);
        $rows = $q->orderByDesc('tf.fuel_date')
            ->orderByDesc('tf.id')
            ->paginate($limit);

        $data = collect($rows->items())->map(function ($row) {
            $tripCode = 'TP-' . str_pad((int) $row->trip_id, 4, '0', STR_PAD_LEFT);

            return [
                'id' => $row->id,
                'trip_id' => $row->trip_id,
                'head_id' => $row->head_id,
                'vehicle_id' => $row->vehicle_id,
                'driver_id' => $row->driver_id,
                'fuel_date' => $row->fuel_date,
                'voucher_no' => $row->voucher_no,
                'fuel_qty' => (float) $row->fuel_qty,
                'unit_price' => (float) $row->unit_price,
                'total_amount' => (float) $row->total_amount,
                'odometer' => $row->odometer,
                'source_type' => $row->source_type,
                'payment_source' => $row->payment_source,
                'note' => $row->note,
                'status' => $row->status,
                'crBy' => $row->crBy,
                'appBy' => $row->appBy,

                'trip' => [
                    'id' => $row->trip_id,
                    'tripTitle' => $row->tripTitle,
                    'trip_code' => $tripCode,
                    'tripCode' => $tripCode,
                 ],

                'account_head' => [
                    'id' => $row->head_id,
                    'name' => $row->account_head_name,
                ],

                'vehicle' => [
                    'id' => $row->vehicle_id,
                    'tVehicleNo' => $row->tVehicleNo,
                    'numberPlate' => $row->numberPlate,
                ],

                'driver' => [
                    'employeeId' => $row->employeeId,
                    'employeeName' => $row->employeeName,
                ],
            ];
        });

        return response()->json([
            'data' => $data,
            'meta' => [
                'current_page' => $rows->currentPage(),
                'last_page' => $rows->lastPage(),
                'per_page' => $rows->perPage(),
                'total' => $rows->total(),
            ],
            'tripFuelTotalStatus' => $tripFuelTotalStatus,
            'totalFuelQty' => (float) ($totalRow->total_fuel_qty ?? 0),
            'totalAmount' => (float) ($totalRow->total_amount ?? 0),
        ]);

    } catch (\Throwable $e) {
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

}
