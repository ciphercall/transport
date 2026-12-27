<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TripSuspenseSettlementResource;
use App\Http\Resources\Transport\TTripResource;
use App\Models\AccountLedgerName;
use App\Models\TripExpense;
use App\Models\TripFuelDetail;
use App\Models\TripSuspenseIssue;
use App\Models\TripSuspenseSettlement;
use App\Models\TripSuspenseSettlementDetail;
use App\Services\Transport\TripSettlementStatusService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TripSuspenseSettlementController extends Controller
{
    // 📄 Index

public function index000(Request $r)
{
    $limit = (int) ($r->limit ?? 50);

    $q = TripSuspenseSettlement::with([
        'trip',
        'vehicle',
        'employee',
        'suspense',
        'trip_expenses',
        'payableLedger',
        'receivableLedger',
        'details' => function ($q) {
            $q->with([
                'suspenseIssue',
                // 'tripExpense',
                'tripExpense.accountLedgerName:id,name',
                'tripFuelDetail',
            ]);
        },
    ])
    ->when($r->filled('trip_id'), function ($q) use ($r) {
        $q->where('trip_id', $r->trip_id);
    })
    ->when($r->filled('driver_id'), function ($q) use ($r) {
        $q->where('driver_id', $r->driver_id);
    })
    ->when($r->filled('vehicle_id'), function ($q) use ($r) {
        $q->where('vehicle_id', $r->vehicle_id);
    })
    ->when($r->filled('start_date') && $r->filled('end_date'), function ($q) use ($r) {
        $q->whereBetween('settlement_date', [$r->start_date, $r->end_date]);
    });

    /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise, without status filter
    |--------------------------------------------------------------------------
    */
    $statusCounts = (clone $q)
        ->select('status')
        ->selectRaw('COUNT(*) as total')
        ->groupBy('status')
        ->pluck('total', 'status')
        ->map(fn ($total) => (int) $total)
        ->toArray();

    $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;

    /*
    |--------------------------------------------------------------------------
    | Status Filter
    |--------------------------------------------------------------------------
    */
    if ($r->filled('status')) {
        $q->where('status', $r->status);
    }

    $rows = $q->latest('id')->paginate($limit);

    return TripSuspenseSettlementResource::collection($rows)->additional([
        'success' => true,
        'meta' => [
            'total'        => $rows->total(),
            'current_page' => $rows->currentPage(),
            'last_page'    => $rows->lastPage(),
            'per_page'     => $rows->perPage(),

            'totalStatus'  => $totalStatus,
        ],
    ]);
}


public function index(Request $r)
{
    $limit = (int) ($r->limit ?? 50);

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
            $value = trim((string) $value);

            if ($value === '' || strtolower($value) === 'all') {
                return [];
            }

            $ids = explode(',', $value);
        }

        return collect($ids)
            ->map(fn ($id) => trim((string) $id))
            ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
            ->unique()
            ->values()
            ->all();
    };

    $q = TripSuspenseSettlement::with([
        'trip',
        'vehicle',
        'employee',
        'suspense',
        'trip_expenses',
        'payableLedger',
        'receivableLedger',
        'details' => function ($q) {
            $q->with([
                'suspenseIssue',
                'tripExpense.accountLedgerName:id,name',
                'tripFuelDetail',
            ]);
        },
    ])
    ->when($r->filled('trip_id'), function ($q) use ($r) {
        $q->where('trip_id', $r->trip_id);
    })

    ->when($r->filled('driver_id'), function ($q) use ($r, $makeIds) {
        $driverIds = $makeIds($r->driver_id);

        if (!empty($driverIds)) {
            $q->whereIn('driver_id', $driverIds);
        }
    })

    ->when($r->filled('vehicle_id'), function ($q) use ($r, $makeIds) {
        $vehicleIds = $makeIds($r->vehicle_id);

        if (!empty($vehicleIds)) {
            $q->whereIn('vehicle_id', $vehicleIds);
        }
    })

    ->when($r->filled('start_date') && $r->filled('end_date'), function ($q) use ($r) {
        $q->whereBetween('settlement_date', [$r->start_date, $r->end_date]);
    });

    /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise, without status filter
    |--------------------------------------------------------------------------
    */
    $statusCounts = (clone $q)
        ->select('status')
        ->selectRaw('COUNT(*) as total')
        ->groupBy('status')
        ->pluck('total', 'status')
        ->map(fn ($total) => (int) $total)
        ->toArray();

    $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;


    // Total Calculation

    $totalSummary = (clone $q)
        ->selectRaw('
            COALESCE(SUM(advance_amount), 0) as total_advance_amount,
            COALESCE(SUM(expense_total), 0) as total_expense_amount,
            COALESCE(SUM(fuel_total), 0) as total_fuel_amount,
            COALESCE(SUM(used_total), 0) as total_used_amount
        ')
        ->first();

    /*
    |--------------------------------------------------------------------------
    | Status Filter
    |--------------------------------------------------------------------------
    */
    if ($r->filled('status')) {
        $q->where('status', $r->status);
    }

    $rows = $q->latest('id')->paginate($limit);

    return TripSuspenseSettlementResource::collection($rows)->additional([
        'success' => true,
        'meta' => [
            'total'        => $rows->total(),
            'current_page' => $rows->currentPage(),
            'last_page'    => $rows->lastPage(),
            'per_page'     => $rows->perPage(),

            'totalStatus'  => $totalStatus,

            'totalAdvanceAmount' => (float) ($totalSummary->total_advance_amount ?? 0),
            'totalExpenseAmount' => (float) ($totalSummary->total_expense_amount ?? 0),
            'totalFuelAmount'    => (float) ($totalSummary->total_fuel_amount ?? 0),
            'totalUsedAmount'    => (float) ($totalSummary->total_used_amount ?? 0),
        ],
    ]);
}

    // ➕ Store

    //without logic

public function store001(Request $r)
{
    DB::beginTransaction();

    try {
        $r->validate([
            'trip_id' => 'required|integer',
            'driver_id' => 'required|integer|exists:sales_employees_flat,employeeId',
            'vehicle_id' => 'required|integer',
            'settlement_date' => 'required|date',
            'payable_id' => 'nullable|integer',
            'receivable_id' => 'nullable|integer',
            'note' => 'nullable|string',

            'cash_return_received' => 'nullable|numeric|min:0',
            'cash_paid_to_driver' => 'nullable|numeric|min:0',
            'driver_due_carried' => 'nullable|numeric|min:0',
            'driver_payable_carried' => 'nullable|numeric|min:0',

            'suspenses' => 'nullable|array',
            'suspenses.*.id' => 'required|integer|exists:trip_suspense_issues,id',

            'expenses' => 'nullable|array',
            'expenses.*.id' => 'nullable|integer|exists:trip_expenses,id',
            'expenses.*.date' => 'nullable|date',
            'expenses.*.expense_head_id' => 'nullable|integer',
            'expenses.*.paymentHead_id' => 'nullable|integer',
            'expenses.*.payment_method' => 'nullable|string|max:50',
            'expenses.*.amount' => 'required|numeric|min:0',
            'expenses.*.note' => 'nullable|string',

            'fuels' => 'nullable|array',
            'fuels.*.id' => 'required|integer|exists:trip_fuel_details,id',
        ]);

        $companyReceivableId = $r->receivable_id ?: null;
        $companyPayableId = $r->payable_id ?: null;

        /*
        |--------------------------------------------------------------------------
        | 1) Selected suspense rows load
        |--------------------------------------------------------------------------
        */
        $suspenseIds = collect($r->suspenses ?? [])
            ->pluck('id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $selectedSuspenses = TripSuspenseIssue::whereIn('id', $suspenseIds)
            ->where('trip_id', $r->trip_id)
            ->where('driver_id', $r->driver_id)
            ->where('vehicle_id', $r->vehicle_id)
            ->get();

        if (count($suspenseIds) !== $selectedSuspenses->count()) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Some selected suspense rows are invalid for this trip/driver/vehicle.',
            ], 422);
        }

        $advanceAmount = (float) $selectedSuspenses->sum('advance_amount');

        /*
        |--------------------------------------------------------------------------
        | 2) Selected fuel rows load
        |--------------------------------------------------------------------------
        */
        $fuelIds = collect($r->fuels ?? [])
            ->pluck('id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $selectedFuels = TripFuelDetail::whereIn('id', $fuelIds)
            ->where('trip_id', $r->trip_id)
            ->where('driver_id', $r->driver_id)
            ->where('vehicle_id', $r->vehicle_id)
            ->get();

        if (count($fuelIds) !== $selectedFuels->count()) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Some selected fuel rows are invalid for this trip/driver/vehicle.',
            ], 422);
        }

        $fuelTotal = (float) $selectedFuels->sum('total_amount');

        /*
        |--------------------------------------------------------------------------
        | 3) Expense total calculate
        |--------------------------------------------------------------------------
        */
        $expenseInputRows = $r->expenses ?? [];
        $expenseTotal = collect($expenseInputRows)->sum(function ($row) {
            return (float) ($row['amount'] ?? 0);
        });

        /*
        |--------------------------------------------------------------------------
        | 4) Header totals
        |--------------------------------------------------------------------------
        */
        $usedTotal = $expenseTotal + $fuelTotal;
        $returnAmount = max($advanceAmount - $usedTotal, 0);
        $payableAmount = max($usedTotal - $advanceAmount, 0);

        /*
        |--------------------------------------------------------------------------
        | 5) Settlement create
        |--------------------------------------------------------------------------
        */
        $settlement = TripSuspenseSettlement::create([
            'trip_id' => $r->trip_id,
            'driver_id' => $r->driver_id,
            'vehicle_id' => $r->vehicle_id,
            'suspense_id' => count($suspenseIds) === 1 ? $suspenseIds[0] : null,

            'settlement_date' => $r->settlement_date,
            'advance_amount' => $advanceAmount,
            'expense_total' => $expenseTotal,
            'fuel_total' => $fuelTotal,
            'used_total' => $usedTotal,
            'return_amount' => $returnAmount,
            'payable_amount' => $payableAmount,

            'cash_return_received' => $r->cash_return_received ?? 0,
            'cash_paid_to_driver' => $r->cash_paid_to_driver ?? 0,
            'driver_due_carried' => $r->driver_due_carried ?? 0,
            'driver_payable_carried' => $r->driver_payable_carried ?? 0,

            'payable_id' => $companyPayableId,
            'receivable_id' => $companyReceivableId,
            'approved_at' => null,
            'note' => $r->note,
            'status' => 'pending',
            'cr_by' => auth()->id() ?? null,
        ]);

        /*
        |--------------------------------------------------------------------------
        | 6) Suspense detail save
        |--------------------------------------------------------------------------
        */
        foreach ($selectedSuspenses as $suspense) {
            TripSuspenseSettlementDetail::create([
                'settlement_id' => $settlement->id,
                'source_type' => 'suspense_issue',
                'source_id' => $suspense->id,
                'amount' => $suspense->advance_amount ?? 0,
                'note' => $suspense->purpose,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | 7) Expense create or update + detail save
        |--------------------------------------------------------------------------
        */
        foreach ($expenseInputRows as $exp) {
            $expenseId = $exp['id'] ?? null;

            if ($expenseId) {
                $expense = TripExpense::where('id', $expenseId)
                    ->where('trip_id', $r->trip_id)
                    ->where('driver_id', $r->driver_id)
                    ->where('vehicle_id', $r->vehicle_id)
                    ->first();

                if (!$expense) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Expense id {$expenseId} is invalid for this trip/driver/vehicle."
                    ], 422);
                }

                $expense->update([
                    'expense_head_id' => $exp['expense_head_id'] ?? $expense->expense_head_id,
                    'paymentHead_id' => $exp['paymentHead_id'] ?? $expense->paymentHead_id,
                    'payment_method' => $exp['payment_method'] ?? $expense->payment_method,
                    'amount' => $exp['amount'] ?? $expense->amount,
                    'note' => $exp['note'] ?? $expense->note,
                    'date' => $exp['date'] ?? $expense->date,
                    'settlement_id' => $settlement->id,
                    'cr_by' => $expense->cr_by ?? auth()->id(),
                ]);
            } else {
                $expense = TripExpense::create([
                    'trip_id' => $r->trip_id,
                    'driver_id' => $r->driver_id,
                    'vehicle_id' => $r->vehicle_id,
                    'expense_head_id' => $exp['expense_head_id'] ?? null,
                    'paymentHead_id' => $exp['paymentHead_id'] ?? null,
                    'payment_method' => $exp['payment_method'] ?? null,
                    'amount' => $exp['amount'] ?? 0,
                    'note' => $exp['note'] ?? null,
                    'date' => $exp['date'] ?? now(),
                    'settlement_id' => $settlement->id,
                    'settled_at' => null,
                    'cr_by' => auth()->id() ?? null,
                ]);
            }

            TripSuspenseSettlementDetail::create([
                'settlement_id' => $settlement->id,
                'source_type' => 'trip_expense',
                'source_id' => $expense->id,
                'amount' => $expense->amount ?? 0,
                'note' => $expense->note,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | 8) Fuel detail mapping save
        |--------------------------------------------------------------------------
        */
        foreach ($selectedFuels as $fuel) {
            TripSuspenseSettlementDetail::create([
                'settlement_id' => $settlement->id,
                'source_type' => 'trip_fuel',
                'source_id' => $fuel->id,
                'amount' => $fuel->total_amount ?? 0,
                'note' => $fuel->note,
            ]);
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Suspense settlement saved successfully',
            'data' => new TripSuspenseSettlementResource(
                $settlement->load([
                    'trip',
                    'vehicle',
                    'employee',
                    'suspense',
                    'details',
                    'payableLedger',
                    'receivableLedger',
                ])
            )
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}


// with logic
public function store(Request $r)
{
    DB::beginTransaction();

    try {
        $r->validate([
            'trip_id' => 'required|integer',
            'driver_id' => 'required|integer|exists:sales_employees_flat,employeeId',
            'vehicle_id' => 'required|integer',
            'settlement_date' => 'required|date',
            'payable_id' => 'nullable|integer',
            'receivable_id' => 'nullable|integer',
            'payment_method' => 'nullable|string',
            'note' => 'nullable|string',

            'cash_return_received' => 'nullable|numeric|min:0',
            'cash_paid_to_driver' => 'nullable|numeric|min:0',
            'driver_due_carried' => 'nullable|numeric|min:0',
            'driver_payable_carried' => 'nullable|numeric|min:0',

            'suspenses' => 'nullable|array',
            'suspenses.*.id' => 'required|integer|exists:trip_suspense_issues,id',

            'expenses' => 'nullable|array',
            'expenses.*.id' => 'nullable|integer|exists:trip_expenses,id',
            'expenses.*.date' => 'nullable|date',
            'expenses.*.expense_head_id' => 'nullable|integer',
            'expenses.*.paymentHead_id' => 'nullable|integer',
            'expenses.*.payment_method' => 'nullable|string|max:50',
            'expenses.*.amount' => 'required|numeric|min:0',
            'expenses.*.note' => 'nullable|string',

            'fuels' => 'nullable|array',
            'fuels.*.id' => 'required|integer|exists:trip_fuel_details,id',
        ]);

        $companyReceivableId = $r->receivable_id ?: null;
        $companyPayableId    = $r->payable_id ?: null;

        /*
        |--------------------------------------------------------------------------
        | 1) Selected suspense rows load
        |--------------------------------------------------------------------------
        */
        $suspenseIds = collect($r->suspenses ?? [])
            ->pluck('id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $selectedSuspenses = TripSuspenseIssue::whereIn('id', $suspenseIds)
            ->where('trip_id', $r->trip_id)
            ->where('driver_id', $r->driver_id)
            ->where('vehicle_id', $r->vehicle_id)
            ->get();

        if (count($suspenseIds) !== $selectedSuspenses->count()) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Some selected suspense rows are invalid for this trip/driver/vehicle.',
            ], 422);
        }

        $advanceAmount = (float) $selectedSuspenses->sum('advance_amount');

        /*
        |--------------------------------------------------------------------------
        | 2) Selected fuel rows load
        |--------------------------------------------------------------------------
        */
        $fuelIds = collect($r->fuels ?? [])
            ->pluck('id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $selectedFuels = TripFuelDetail::whereIn('id', $fuelIds)
            ->where('trip_id', $r->trip_id)
            ->where('driver_id', $r->driver_id)
            ->where('vehicle_id', $r->vehicle_id)
            ->get();

        if (count($fuelIds) !== $selectedFuels->count()) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Some selected fuel rows are invalid for this trip/driver/vehicle.',
            ], 422);
        }

        $fuelTotal = (float) $selectedFuels->sum('total_amount');

        /*
        |--------------------------------------------------------------------------
        | 3) Expense total calculate
        |--------------------------------------------------------------------------
        */
        $expenseInputRows = $r->expenses ?? [];
        $expenseTotal = collect($expenseInputRows)->sum(function ($row) {
            return (float) ($row['amount'] ?? 0);
        });

        /*
        |--------------------------------------------------------------------------
        | 4) Header totals
        |--------------------------------------------------------------------------
        */
        $usedTotal     = $expenseTotal + $fuelTotal;
        $returnAmount  = max($advanceAmount - $usedTotal, 0);
        $payableAmount = max($usedTotal - $advanceAmount, 0);

        /*
        |--------------------------------------------------------------------------
        | 5) Driver suspense carry logic
        |--------------------------------------------------------------------------
        | payable_id empty payable driver_payable_carried save
        | receivable_id empty receivable driver_due_carried save
        */
        $driverDueCarried = (float) ($r->driver_due_carried ?? 0);
        $driverPayableCarried = (float) ($r->driver_payable_carried ?? 0);

        if ($payableAmount > 0 && empty($companyPayableId)) {
            $driverPayableCarried += $payableAmount;
        }

        if ($returnAmount > 0 && empty($companyReceivableId)) {
            $driverDueCarried += $returnAmount;
        }

        /*
        |--------------------------------------------------------------------------
        | 6) Settlement create
        |--------------------------------------------------------------------------
        */
        $settlement = TripSuspenseSettlement::create([
            'trip_id' => $r->trip_id,
            'driver_id' => $r->driver_id,
            'vehicle_id' => $r->vehicle_id,
            'suspense_id' => count($suspenseIds) === 1 ? $suspenseIds[0] : null,

            'settlement_date' => $r->settlement_date,
            'advance_amount' => $advanceAmount,
            'expense_total' => $expenseTotal,
            'fuel_total' => $fuelTotal,
            'used_total' => $usedTotal,
            'return_amount' => $returnAmount,
            'payable_amount' => $payableAmount,

            'cash_return_received' => $r->cash_return_received ?? 0,
            'cash_paid_to_driver' => $r->cash_paid_to_driver ?? 0,
            'driver_due_carried' => $driverDueCarried,
            'driver_payable_carried' => $driverPayableCarried,

            'payable_id' => $companyPayableId,
            'receivable_id' => $companyReceivableId,
            'payment_method' => $r->payment_method,
            'approved_at' => null,
            'note' => $r->note,
            'status' => 'pending',
            'cr_by' => auth()->id() ?? null,
        ]);

        /*
        |--------------------------------------------------------------------------
        | 7) Suspense detail save
        |--------------------------------------------------------------------------
        */
        foreach ($selectedSuspenses as $suspense) {
            TripSuspenseSettlementDetail::create([
                'settlement_id' => $settlement->id,
                'source_type' => 'suspense_issue',
                'source_id' => $suspense->id,
                'amount' => $suspense->advance_amount ?? 0,
                'note' => $suspense->purpose,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | 8) Expense create or update + detail save
        |--------------------------------------------------------------------------
        */
        foreach ($expenseInputRows as $exp) {
            $expenseId = $exp['id'] ?? null;

            if ($expenseId) {
                $expense = TripExpense::where('id', $expenseId)
                    ->where('trip_id', $r->trip_id)
                    ->where('driver_id', $r->driver_id)
                    ->where('vehicle_id', $r->vehicle_id)
                    ->first();

                if (!$expense) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Expense id {$expenseId} is invalid for this trip/driver/vehicle."
                    ], 422);
                }

                $expense->update([
                    'expense_head_id' => $exp['expense_head_id'] ?? $expense->expense_head_id,
                    'paymentHead_id' => $exp['paymentHead_id'] ?? $expense->paymentHead_id,
                    'payment_method' => $exp['payment_method'] ?? $expense->payment_method,
                    'amount' => $exp['amount'] ?? $expense->amount,
                    'note' => $exp['note'] ?? $expense->note,
                    'date' => $exp['date'] ?? $expense->date,
                    'settlement_id' => $settlement->id,
                    'cr_by' => $expense->cr_by ?? auth()->id(),
                ]);
            } else {
                $expense = TripExpense::create([
                    'trip_id' => $r->trip_id,
                    'driver_id' => $r->driver_id,
                    'vehicle_id' => $r->vehicle_id,
                    'expense_head_id' => $exp['expense_head_id'] ?? null,
                    'paymentHead_id' => $exp['paymentHead_id'] ?? null,
                    'payment_method' => $exp['payment_method'] ?? null,
                    'amount' => $exp['amount'] ?? 0,
                    'note' => $exp['note'] ?? null,
                    'date' => $exp['date'] ?? now(),
                    'settlement_id' => $settlement->id,
                    'settled_at' => null,
                    'cr_by' => auth()->id() ?? null,
                ]);
            }

            TripSuspenseSettlementDetail::create([
                'settlement_id' => $settlement->id,
                'source_type' => 'trip_expense',
                'source_id' => $expense->id,
                'amount' => $expense->amount ?? 0,
                'note' => $expense->note,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | 9) Fuel detail mapping save
        |--------------------------------------------------------------------------
        */
        foreach ($selectedFuels as $fuel) {
            TripSuspenseSettlementDetail::create([
                'settlement_id' => $settlement->id,
                'source_type' => 'trip_fuel',
                'source_id' => $fuel->id,
                'amount' => $fuel->total_amount ?? 0,
                'note' => $fuel->note,
            ]);
        }

        if (config('pcns.enabled')) {
            if ($record = \App\Pcns\Events::settlement($settlement->id)) {
                \App\Pcns\Outbox::emit('transport.trip.settlement_pending', $record);
            }
        }

        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Suspense settlement saved successfully',
            'data' => new TripSuspenseSettlementResource(
                $settlement->load([
                    'trip',
                    'vehicle',
                    'employee',
                    'suspense',
                    'details',
                    'payableLedger',
                    'receivableLedger',
                ])
            )
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

    // =========================
    // SHOW
    // =========================

    public function showOld($id)
{
    $settlement = TripSuspenseSettlement::with([
        'trip',
        'vehicle',
        'employee',
        'suspense',
        'trip_expenses',
        'payableLedger',
        'receivableLedger',
        'details' => function ($q) {
            $q->with([
                //'suspenseIssue',
                'suspenseIssue.trip:id,tripTitle',
                'suspenseIssue.employee:id,employeeId,employeeName',
                'suspenseIssue.vehicle:id,tVehicleNo',
                // 'tripExpense',
                'tripExpense.accountLedgerName:id,name',
                'tripFuelDetail',
            ])->orderBy('id', 'asc');
        },
    ])->findOrFail($id);

    return response()->json([
        'success' => true,
        'data' => new TripSuspenseSettlementResource($settlement),
    ]);
}

public function show000($id)
{
    $settlement = TripSuspenseSettlement::with([
        'trip',
        'vehicle',
        'employee',
        'suspense',
        'trip_expenses',
        'payableLedger',
        'receivableLedger',

        'details' => function ($q) {
            $q->with([
                'suspenseIssue.trip:id,tripTitle',
                'suspenseIssue.employee:id,employeeId,employeeName',
                'suspenseIssue.vehicle:id,tVehicleNo',
                'tripExpense.accountLedgerName:id,name',
                'tripFuelDetail',
            ])->orderBy('id', 'asc');
        },

    ])->findOrFail($id);

    $trip = $settlement->trip;

    if (!$trip) {
        return response()->json([
            'success' => false,
            'message' => 'Related trip not found.',
        ], 404);
    }

    // Full trip data
    $data = (new TTripResource($trip))->resolve(request());

    // Main Settlement ID
    $data['id'] = $settlement->id;

    // Related Trip ID
    $data['tripId'] = $trip->id;

    // Full settlement data
    $data['settlement'] = (
        new TripSuspenseSettlementResource($settlement)
    )->resolve(request());

    return response()->json($data, 200);
}

public function show($id)
{
    $settlement = TripSuspenseSettlement::with([
        'trip',
        'vehicle',
        'employee',
        'suspense',
        'trip_expenses',
        'payableLedger',
        'receivableLedger',

        'details' => function ($q) {
            $q->with([
                'suspenseIssue.trip:id,tripTitle',
                'suspenseIssue.employee:id,employeeId,employeeName',
                'suspenseIssue.vehicle:id,tVehicleNo',
                'tripExpense.accountLedgerName:id,name',
                'tripFuelDetail',
            ])->orderBy('id', 'asc');
        },

    ])->findOrFail($id);

    $trip = $settlement->trip;

    if (!$trip) {
        return response()->json([
            'success' => false,
            'message' => 'Related trip not found.',
        ], 404);
    }

    // Full trip data
    $data = (new TTripResource($trip))->resolve(request());

    // Settlement data
    $data['settlement'] = (
        new TripSuspenseSettlementResource($settlement)
    )->resolve(request());

    return response()->json($data, 200);
}

    // ✏️ Update

    public function update(Request $r, $id)
    {
        DB::beginTransaction();

        try {
            $settlement = TripSuspenseSettlement::findOrFail($id);

            $r->validate([
                'trip_id' => 'required|integer',
                'driver_id' => 'required|integer|exists:sales_employees_flat,employeeId',
                'vehicle_id' => 'required|integer',
                'settlement_date' => 'required|date',
                'payable_id' => 'nullable|integer',
                'receivable_id' => 'nullable|integer',
                'payment_method' => 'nullable|string',
                'note' => 'nullable|string',

                'cash_return_received' => 'nullable|numeric|min:0',
                'cash_paid_to_driver' => 'nullable|numeric|min:0',
                'driver_due_carried' => 'nullable|numeric|min:0',
                'driver_payable_carried' => 'nullable|numeric|min:0',

                'suspenses' => 'nullable|array',
                'suspenses.*.id' => 'required|integer|exists:trip_suspense_issues,id',

                'expenses' => 'nullable|array',
                'expenses.*.id' => 'nullable|integer|exists:trip_expenses,id',
                'expenses.*.date' => 'nullable|date',
                'expenses.*.expense_head_id' => 'nullable|integer',
                'expenses.*.paymentHead_id' => 'nullable|integer',
                'expenses.*.payment_method' => 'nullable|string|max:50',
                'expenses.*.amount' => 'required|numeric|min:0',
                'expenses.*.note' => 'nullable|string',

                'fuels' => 'nullable|array',
                'fuels.*.id' => 'required|integer|exists:trip_fuel_details,id',
            ]);

            $companyReceivableId = $r->receivable_id ?: null;
            $companyPayableId    = $r->payable_id ?: null;

            /*
            |------------------------------------------------------------
            | 1) Previous settlement linked expenses unlink
            |------------------------------------------------------------
            */
            TripExpense::where('settlement_id', $settlement->id)->update([
                'settlement_id' => null,
            ]);

            /*
            |------------------------------------------------------------
            | 2) Selected suspense rows load
            |------------------------------------------------------------
            */
            $suspenseIds = collect($r->suspenses ?? [])
                ->pluck('id')
                ->filter()
                ->unique()
                ->values()
                ->all();

            $selectedSuspenses = TripSuspenseIssue::whereIn('id', $suspenseIds)
                ->where('trip_id', $r->trip_id)
                ->where('driver_id', $r->driver_id)
                ->where('vehicle_id', $r->vehicle_id)
                ->get();

            if (count($suspenseIds) !== $selectedSuspenses->count()) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Some selected suspense rows are invalid for this trip/driver/vehicle.',
                ], 422);
            }

            $advanceAmount = (float) $selectedSuspenses->sum('advance_amount');

            /*
            |------------------------------------------------------------
            | 3) Selected fuel rows load
            |------------------------------------------------------------
            */
            $fuelIds = collect($r->fuels ?? [])
                ->pluck('id')
                ->filter()
                ->unique()
                ->values()
                ->all();

            $selectedFuels = TripFuelDetail::whereIn('id', $fuelIds)
                ->where('trip_id', $r->trip_id)
                ->where('driver_id', $r->driver_id)
                ->where('vehicle_id', $r->vehicle_id)
                ->get();

            if (count($fuelIds) !== $selectedFuels->count()) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Some selected fuel rows are invalid for this trip/driver/vehicle.',
                ], 422);
            }

            $fuelTotal = (float) $selectedFuels->sum('total_amount');

            /*
            |------------------------------------------------------------
            | 4) Expense total calculate
            |------------------------------------------------------------
            */
            $expenseInputRows = $r->expenses ?? [];
            $expenseTotal = collect($expenseInputRows)->sum(function ($row) {
                return (float) ($row['amount'] ?? 0);
            });

            /*
            |------------------------------------------------------------
            | 5) Header totals calculate
            |------------------------------------------------------------
            */
            $usedTotal = $expenseTotal + $fuelTotal;
            $returnAmount = max($advanceAmount - $usedTotal, 0);
            $payableAmount = max($usedTotal - $advanceAmount, 0);

            /*
            |------------------------------------------------------------
            | 6) Settlement update
            |------------------------------------------------------------
            */
            $settlement->update([
                'trip_id' => $r->trip_id,
                'driver_id' => $r->driver_id,
                'vehicle_id' => $r->vehicle_id,
                'suspense_id' => count($suspenseIds) === 1 ? $suspenseIds[0] : null,

                'settlement_date' => $r->settlement_date,
                'advance_amount' => $advanceAmount,
                'expense_total' => $expenseTotal,
                'fuel_total' => $fuelTotal,
                'used_total' => $usedTotal,
                'return_amount' => $returnAmount,
                'payable_amount' => $payableAmount,

                'cash_return_received' => $r->cash_return_received ?? 0,
                'cash_paid_to_driver' => $r->cash_paid_to_driver ?? 0,
                'driver_due_carried' => $r->driver_due_carried ?? 0,
                'driver_payable_carried' => $r->driver_payable_carried ?? 0,

                'payable_id' => $companyPayableId,
                'receivable_id' => $companyReceivableId,
                'payment_method' => $r->payment_method,
                'note' => $r->note,
            ]);

            /*
            |------------------------------------------------------------
            | 7) Old details delete
            |------------------------------------------------------------
            */
            TripSuspenseSettlementDetail::where('settlement_id', $settlement->id)->delete();

            /*
            |------------------------------------------------------------
            | 8) Suspense detail save
            |------------------------------------------------------------
            */
            foreach ($selectedSuspenses as $suspense) {
                TripSuspenseSettlementDetail::create([
                    'settlement_id' => $settlement->id,
                    'source_type' => 'suspense_issue',
                    'source_id' => $suspense->id,
                    'amount' => $suspense->advance_amount ?? 0,
                    'note' => $suspense->purpose,
                ]);
            }

            /*
            |------------------------------------------------------------
            | 9) Expense create/update + detail save
            |------------------------------------------------------------
            */
            foreach ($expenseInputRows as $exp) {
                $expenseId = $exp['id'] ?? null;

                if ($expenseId) {
                    $expense = TripExpense::where('id', $expenseId)
                        ->where('trip_id', $r->trip_id)
                        ->where('driver_id', $r->driver_id)
                        ->where('vehicle_id', $r->vehicle_id)
                        ->first();

                    if (!$expense) {
                        DB::rollBack();
                        return response()->json([
                            'success' => false,
                            'message' => "Expense id {$expenseId} is invalid for this trip/driver/vehicle."
                        ], 422);
                    }

                    $expense->update([
                        'expense_head_id' => $exp['expense_head_id'] ?? $expense->expense_head_id,
                        'paymentHead_id' => $exp['paymentHead_id'] ?? $expense->paymentHead_id,
                        'payment_method' => $exp['payment_method'] ?? $expense->payment_method,
                        'amount' => $exp['amount'] ?? $expense->amount,
                        'note' => $exp['note'] ?? $expense->note,
                        'date' => $exp['date'] ?? $expense->date,
                        'settlement_id' => $settlement->id,
                    ]);
                } else {
                    $expense = TripExpense::create([
                        'trip_id' => $r->trip_id,
                        'driver_id' => $r->driver_id,
                        'vehicle_id' => $r->vehicle_id,
                        'expense_head_id' => $exp['expense_head_id'] ?? null,
                        'paymentHead_id' => $exp['paymentHead_id'] ?? null,
                        'payment_method' => $exp['payment_method'] ?? null,
                        'amount' => $exp['amount'] ?? 0,
                        'note' => $exp['note'] ?? null,
                        'date' => $exp['date'] ?? now(),
                        'settlement_id' => $settlement->id,
                        'settled_at' => null,
                        'cr_by' => auth()->id() ?? null,
                    ]);
                }

                TripSuspenseSettlementDetail::create([
                    'settlement_id' => $settlement->id,
                    'source_type' => 'trip_expense',
                    'source_id' => $expense->id,
                    'amount' => $expense->amount ?? 0,
                    'note' => $expense->note,
                ]);
            }

            /*
            |------------------------------------------------------------
            | 10) Fuel detail mapping save
            |------------------------------------------------------------
            */
            foreach ($selectedFuels as $fuel) {
                TripSuspenseSettlementDetail::create([
                    'settlement_id' => $settlement->id,
                    'source_type' => 'trip_fuel',
                    'source_id' => $fuel->id,
                    'amount' => $fuel->total_amount ?? 0,
                    'note' => $fuel->note,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Suspense settlement updated successfully',
                'data' => new TripSuspenseSettlementResource(
                    $settlement->load([
                        'trip',
                        'vehicle',
                        'employee',
                        'suspense',
                        'trip_expenses',
                        'details',
                        'payableLedger',
                        'receivableLedger',
                    ])
                )
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }
    // ⚡ Status Update
    public function updateStatus00(Request $r, $id)
    {
        $settlement = TripSuspenseSettlement::findOrFail($id);
        $settlement->status = $r->status ?? 'approved';
        $settlement->app_by = auth()->id();
        $settlement->approved_at = now();
        $settlement->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TripSuspenseSettlementResource($settlement->load([
                'trip',
                'vehicle',
                'employee',
                'suspense',
                'trip_expenses',
                'details',
                'payableLedger',
                'receivableLedger',
            ]))
        ]);
    }

    public function updateStatus(Request $request, $id, TripSettlementStatusService $statusService)
{
    $validated = $request->validate([
        'status' => [
            'required',
            'string',
            Rule::in(['pending', 'approved', 'declined', 'settled']),
        ],
    ]);

    $settlement = $statusService->updateStatus(
        (int) $id,
        $validated['status']
    );

    return response()->json([
        'message' => 'Status updated successfully',
        'data'    => new TripSuspenseSettlementResource($settlement->load([
            'trip',
            'vehicle',
            'employee',
            'suspense',
            'trip_expenses',
            'details',
            'payableLedger',
            'receivableLedger',
        ])),
    ]);
}

    // ❌ Delete
    public function destroy00($id)
    {
        DB::beginTransaction();
        try {
            $settlement = TripSuspenseSettlement::findOrFail($id);

            TripSuspenseSettlementDetail::where('settlement_id', $settlement->id)->delete();
            TripExpense::where('settlement_id', $settlement->id)->delete();
            $settlement->delete();

            DB::commit();

            return response()->json([
                'message' => 'Deleted successfully'
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

     // =========================
    // DESTROY
    // =========================
    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $settlement = TripSuspenseSettlement::findOrFail($id);

            // linked expenses unlink করা better, delete না
            TripExpense::where('settlement_id', $settlement->id)->update([
                'settlement_id' => null,
            ]);

            TripSuspenseSettlementDetail::where('settlement_id', $settlement->id)->delete();

            $settlement->delete();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Deleted successfully',
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }
}
