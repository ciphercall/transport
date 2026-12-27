<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TripSupplierBillResource;
use App\Models\TripSupplierBill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\InvoiceWisePaymentService;
use App\Services\LabourDetailsAddService;
use App\Services\AccountsCreditService;
use App\Services\AccountsDebitService;
use App\Services\AddSmsService;
use App\Services\CacheService;
use App\Models\AccountLedgerName;

class TripSupplierBillController extends Controller
{

    private $accountDebit;
    private $accountCredit;
    protected $cacheService;
    protected $invoicePayment;
    protected $labourDetailsAddService;
    protected $sendOrderConfirmationSms;

    public function __construct(
        AccountsDebitService $accountDebit,
        AccountsCreditService $accountCredit,
        CacheService $cacheService,
        InvoiceWisePaymentService $invoicePayment,
        LabourDetailsAddService $labourDetailsAddService,
        AddSmsService $sendOrderConfirmationSms // Inject it correctly
    ) {
        $this->accountDebit = $accountDebit;
        $this->accountCredit = $accountCredit;
        $this->cacheService = $cacheService;
        $this->invoicePayment = $invoicePayment;
        $this->labourDetailsAddService = $labourDetailsAddService;
        $this->sendOrderConfirmationSms = $sendOrderConfirmationSms;
    }
    // 📄 List
    public function index(Request $r)
    {
        $start_date = $r->start_date ?? now()->subYear()->format('Y-m-d');
        $end_date = $r->end_date ?? now()->format('Y-m-d');

         /*
    |--------------------------------------------------------------------------
    | Multi ID Helper
    |--------------------------------------------------------------------------
    */
    $makeIds = function ($value) {
        if ($value === null || $value === '' || strtolower((string) $value) === 'all') {
            return [];
        }

        $ids = is_array($value)
            ? $value
            : explode(',', $value);

        return collect($ids)
            ->map(fn ($id) => trim((string) $id))
            ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all')
            ->unique()
            ->values()
            ->all();
    };


        $q = TripSupplierBill::query();

        if ($r->trip_id)     $q->where('trip_id', $r->trip_id);
        if ($r->supplierId)  $q->where('supplierId', $r->supplierId);
        if ($r->head_id)  $q->where('head_id', $r->head_id);

        if ($r->filled('driverId')) {
            $driverIds = $makeIds($r->driverId);

            if (!empty($driverIds)) {
                $q->whereHas('trip', function ($query) use ($driverIds) {
                    $query->whereIn('driverId', $driverIds);
                });
            }
        }

        if ($start_date && $end_date) {
            $q->whereBetween('date', [$start_date, $end_date]);
        }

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


        //Total Amount -

        $totalAmount = (clone $q)
        ->selectRaw('COALESCE(SUM(amount), 0) as total_amount')
        ->value('total_amount');


        if ($r->status) $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $points = $q->latest('id')->paginate($limit);

        return TripSupplierBillResource::collection($points)->additional([
            'meta' => [
                'total'         => $points->total(),
                'current_page'  => $points->currentPage(),
                'last_page'     => $points->lastPage(),
                'per_page'      => $points->perPage(),
                'totalStatus'  => $totalStatus,
                'totalAmount'   => (float) ($totalAmount ?? 0),
            ],
        ]);
    }


    // ➕ Store (no validation)
    public function store(Request $r)
    {
        DB::beginTransaction();
        try {
            $r->merge(['cr_by' => auth()->user()->id]);
            $bill = TripSupplierBill::create($r->all());
            DB::commit();
            return response()->json([
                'message' => 'Supplier bill created successfully',
                'data'    => new TripSupplierBillResource($bill)
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // 🔍 Show
    public function show($id)
    {
        $bill = TripSupplierBill::with('supplier:id,tradeName')->findOrFail($id);
        return new TripSupplierBillResource($bill);
    }

    // ✏️ Update
    public function update(Request $r, $id)
    {

        $bill = TripSupplierBill::findOrFail($id);
        $r->merge(['app_by' => auth()->user()->id]);
        $bill->update($r->all());
        return response()->json([
            'message' => 'Updated successfully',
            'data'    => new TripSupplierBillResource($bill)
        ]);
    }

    // ⚡ Status update
    public function updateStatus00(Request $r, $id)
    {
        $bill = TripSupplierBill::findOrFail($id);
        $bill->status = $r->status ?? 'approved';
        // $bill->app_by = $r->app_by ?? null;
        $bill->app_by = auth()->user()->id;

        $bill->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new TripSupplierBillResource($bill)
        ]);
    }




    public function updateStatus(Request $request, $id)
    {
        DB::beginTransaction();

        try {

            $request->validate([
                'status' => 'required|string|in:approved,pending,declined',
            ]);

            $bill = TripSupplierBill::lockForUpdate()
                ->with('supplier')
                ->find($id);

            if (!$bill) {
                return response()->json(['message' => 'Supplier Bill not found'], 404);
            }

            if ($bill->status === 'approved') {
                return response()->json([
                    'message' => 'Approved bill status cannot be changed'
                ], 403);
            }

            $bill->status = $request->status;
            $bill->app_by = auth()->id();

            if ($bill->status === 'approved') {

                $companyId   = 3;
                $voucherNo   = $bill->voucher_number;
                $voucherType = 'SupplierBill';
                $voucherDate = $bill->date;
                $amount      = (float) $bill->amount;

                // Supplier Ledger (Vendor)
                $supplierLedger = AccountLedgerName::where([
                    'partyId'   => $bill->supplierId,
                    'partyType' => 'V'
                ])->first();

                if (!$supplierLedger) {
                    throw new \Exception('Supplier ledger not found');
                }

                // Expense Head Ledger (head_id => account_ledger_name.id)
                $expenseLedger = AccountLedgerName::where('id', $bill->head_id)->first();
                if (!$expenseLedger) {
                    throw new \Exception('Expense head ledger not found');
                }

                // ========= Invoice Due/Paid  =========
                $paidAmount    = 0;
                $dueAmount     = $amount;
                $invoiceStatus = 'Due';
                $invoiceNote   = 'Supplier bill approved';

                if ((float) $supplierLedger->current_balance < 0) {
                    $currentBalance = abs((float) $supplierLedger->current_balance);

                    if ($currentBalance >= $amount) {
                        $invoiceStatus = 'Paid';
                        $invoiceNote   = 'Paid in full';
                        $paidAmount    = $amount;
                        $dueAmount     = 0;
                    } else {
                        $invoiceStatus = 'Partial';
                        $invoiceNote   = 'Partially paid';
                        $paidAmount    = $currentBalance;
                        $dueAmount     = $amount - $currentBalance;
                    }
                }

                //  Lock both ledgers to avoid race condition
                AccountLedgerName::whereIn('id', [$bill->head_id, $supplierLedger->id])
                    ->lockForUpdate()
                    ->get();

                // ========= Transactions Insert =========
                // EXPENSE → DEBIT
                $this->accountDebit->setDebitData(
                    chartOfHeadId: $bill->head_id,
                    companyId: $companyId,
                    voucherNo: $voucherNo,
                    voucherType: $voucherType,
                    voucherDate: $voucherDate,
                    note: 'Supplier bill expense',
                    debit: $amount
                );

                // SUPPLIER → CREDIT
                $this->accountCredit->setCreditData(
                    chartOfHeadId: $supplierLedger->id,
                    companyId: $companyId,
                    voucherNo: $voucherNo,
                    voucherType: $voucherType,
                    voucherDate: $voucherDate,
                    note: 'Supplier bill payable',
                    credit: $amount
                );


                DB::statement(
                    'UPDATE account_ledger_name
                     SET "current_balance" = COALESCE("current_balance",0) + ?, "updated_at" = NOW()
                     WHERE id = ?',
                    [ (0 - $amount), $bill->head_id ]
                );

                // Supplier payable: credit => current_balance বাড়বে
                DB::statement(
                    'UPDATE account_ledger_name
                     SET "current_balance" = COALESCE("current_balance",0) + ?, "updated_at" = NOW()
                     WHERE id = ?',
                    [ ($amount - 0), $supplierLedger->id ]
                );

                // ========= PAYMENT / DUE =========
                $this->invoicePayment->setPaymentInvoice(
                    paymentReceiveId: 0,
                    saleInvoiceId: $bill->id,
                    dueAmount: $dueAmount,
                    paidAmount: $paidAmount,
                    paidDate: $voucherDate,
                    note: $invoiceNote,
                    status: $invoiceStatus,
                    invoiceType: 2
                );

                // LABOUR
                if (!empty($bill->labour_id)) {
                    $this->labourDetailsAddService->addLabourDetail(
                        labourId: $bill->labour_id,
                        depotId: $bill->depot_id,
                        transactionId: $bill->id,
                        transactionType: 'supplierBill',
                        workType: 'Supplier Bill',
                        tDate: $voucherDate,
                        qty: 1,
                        status: 'approved'
                    );
                }

                // SMS
                try {
                    if ($bill->supplier && $bill->supplier->phone) {
                        $sms = "Dear {$bill->supplier->tradeName}, "
                            . "Your Bill #{$voucherNo} amount {$amount} has been approved.";

                        $this->sendOrderConfirmationSms->sendCustomSms(
                            $bill->supplier->phone,
                            $sms
                        );
                    }
                } catch (\Exception $e) {
                    // ignore sms failure
                }
            }

            $bill->save();
            DB::commit();

            return response()->json([
                'message' => 'Supplier Bill status updated successfully',
                'data'    => new TripSupplierBillResource($bill)
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }



    // ❌ Delete
    public function destroy($id)
    {
        TripSupplierBill::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}