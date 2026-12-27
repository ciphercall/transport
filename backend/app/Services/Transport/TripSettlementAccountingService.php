<?php

namespace App\Services\Transport;

use App\Models\TripExpense;
use App\Models\TripFuelDetail;
use App\Models\TripSuspenseIssue;
use App\Models\TripSuspenseSettlement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class TripSettlementAccountingService
{
    private string $voucherType = 'TripSuspenseSettlement';
    private string $trCategory  = 'trip_suspense_settlement';

    public function postOnSettled(TripSuspenseSettlement $settlement): void
    {
        $settlement->loadMissing([
            'trip',
            'suspense',
            'details',
        ]);

        $voucherNo = $this->settlementVoucherNo($settlement);

        // duplicate transaction block
        if ($this->alreadyPosted($voucherNo)) {
            return;
        }

        $companyId = $this->getCompanyIdFromTrip((int) $settlement->trip_id);
        $driverSuspenseLedgerId = $this->getDriverSuspenseLedgerId($settlement);
        $voucherDate = $this->dateOnly($settlement->settlement_date ?: now());

        // advance issue approved হওয়ার সময় Dr suspense already হয়েছে
        // settlement এ expense/fuel দিয়ে সেই suspense clear হবে
        $advanceRemaining = (float) ($settlement->advance_amount ?? 0);

        $this->postExpenseAndFuelAdjustment(
            settlement: $settlement,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherDate: $voucherDate,
            driverSuspenseLedgerId: $driverSuspenseLedgerId,
            advanceRemaining: $advanceRemaining
        );

        $this->postDriverReturnIfPaid(
            settlement: $settlement,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherDate: $voucherDate,
            driverSuspenseLedgerId: $driverSuspenseLedgerId,
            advanceRemaining: $advanceRemaining
        );

        $this->postCashPaidToDriverIfPaid(
            settlement: $settlement,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherDate: $voucherDate,
            driverSuspenseLedgerId: $driverSuspenseLedgerId
        );

        $this->markSelectedSuspenseAmountsAsSettled($settlement);
    }

    private function postExpenseAndFuelAdjustment(
        TripSuspenseSettlement $settlement,
        int $companyId,
        string $voucherNo,
        string $voucherDate,
        int $driverSuspenseLedgerId,
        float &$advanceRemaining
    ): void {
        $details = $settlement->details
            ->filter(function ($detail) {
                return in_array(strtolower((string) $detail->source_type), [
                    'trip_expense',
                    'trip_fuel',
                ], true);
            })
            ->values();

        foreach ($details as $detail) {
            $sourceType = strtolower((string) $detail->source_type);
            $sourceId   = (int) $detail->source_id;
            $amount     = (float) ($detail->amount ?? 0);

            if ($amount <= 0) {
                continue;
            }

            $debitLedgerId = $this->getExpenseOrFuelHeadId($sourceType, $sourceId);

            if (!$debitLedgerId) {
                throw ValidationException::withMessages([
                    'ledger' => [
                        "Ledger head missing for {$sourceType}, source id {$sourceId}."
                    ],
                ]);
            }

            $note = "Trip Settlement | {$sourceType} | Source ID: {$sourceId} | Settlement ID: {$settlement->id}";

            // DR Expense/Fuel Head
            $this->createTransactionAndUpdateBalance(
                chartOfHeadId: $debitLedgerId,
                companyId: $companyId,
                voucherNo: $voucherNo,
                voucherType: $this->voucherType,
                voucherDate: $voucherDate,
                note: $note . ' | DR expense/fuel head',
                debit: $amount,
                credit: 0
            );

            // CR side split:
            // advanceRemaining পর্যন্ত Driver Suspense credit হবে
            // extra থাকলে Payable ledger / Driver Suspense credit হবে
            $this->creditSettlementAmount(
                settlement: $settlement,
                companyId: $companyId,
                voucherNo: $voucherNo,
                voucherDate: $voucherDate,
                amount: $amount,
                driverSuspenseLedgerId: $driverSuspenseLedgerId,
                advanceRemaining: $advanceRemaining,
                note: $note
            );
        }
    }

    private function creditSettlementAmount(
        TripSuspenseSettlement $settlement,
        int $companyId,
        string $voucherNo,
        string $voucherDate,
        float $amount,
        int $driverSuspenseLedgerId,
        float &$advanceRemaining,
        string $note
    ): void {
        $leftAmount = $amount;

        // 1. Advance amount clear against Driver Suspense
        if ($advanceRemaining > 0) {
            $suspenseCredit = min($leftAmount, $advanceRemaining);

            if ($suspenseCredit > 0) {
                $this->createTransactionAndUpdateBalance(
                    chartOfHeadId: $driverSuspenseLedgerId,
                    companyId: $companyId,
                    voucherNo: $voucherNo,
                    voucherType: $this->voucherType,
                    voucherDate: $voucherDate,
                    note: $note . ' | CR driver suspense',
                    debit: 0,
                    credit: $suspenseCredit
                );

                $advanceRemaining -= $suspenseCredit;
                $leftAmount -= $suspenseCredit;
            }
        }

        // 2. Expense/Fuel advance এর বেশি হলে company payable to driver
        if ($leftAmount > 0) {
            $payableLedgerId = (int) ($settlement->payable_id ?: $driverSuspenseLedgerId);

            $this->createTransactionAndUpdateBalance(
                chartOfHeadId: $payableLedgerId,
                companyId: $companyId,
                voucherNo: $voucherNo,
                voucherType: $this->voucherType,
                voucherDate: $voucherDate,
                note: $note . ' | CR driver payable',
                debit: 0,
                credit: $leftAmount
            );
        }
    }

    private function postDriverReturnIfPaid(
        TripSuspenseSettlement $settlement,
        int $companyId,
        string $voucherNo,
        string $voucherDate,
        int $driverSuspenseLedgerId,
        float &$advanceRemaining
    ): void {
        $cashReturn = (float) ($settlement->cash_return_received ?? 0);

        // cash return না দিলে driver_due_carried হিসেবে suspense balance থাকবে
        if ($cashReturn <= 0) {
            return;
        }

        if (empty($settlement->receivable_id)) {
            throw ValidationException::withMessages([
                'receivable_id' => [
                    'Driver cash return received আছে, কিন্তু receivable/cash/bank ledger নেই.'
                ],
            ]);
        }

        if ($cashReturn > ($advanceRemaining + 0.01)) {
            throw ValidationException::withMessages([
                'cash_return_received' => [
                    'Cash return amount remaining advance amount এর বেশি হতে পারবে না.'
                ],
            ]);
        }

        $note = "Trip Settlement | Driver cash return | Settlement ID: {$settlement->id}";

        // DR Cash/Bank/Receivable
        $this->createTransactionAndUpdateBalance(
            chartOfHeadId: (int) $settlement->receivable_id,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherType: $this->voucherType,
            voucherDate: $voucherDate,
            note: $note . ' | DR cash/bank/receivable',
            debit: $cashReturn,
            credit: 0
        );

        // CR Driver Suspense
        $this->createTransactionAndUpdateBalance(
            chartOfHeadId: $driverSuspenseLedgerId,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherType: $this->voucherType,
            voucherDate: $voucherDate,
            note: $note . ' | CR driver suspense',
            debit: 0,
            credit: $cashReturn
        );

        $advanceRemaining -= $cashReturn;
    }

    private function postCashPaidToDriverIfPaid(
        TripSuspenseSettlement $settlement,
        int $companyId,
        string $voucherNo,
        string $voucherDate,
        int $driverSuspenseLedgerId
    ): void {
        $cashPaid = (float) ($settlement->cash_paid_to_driver ?? 0);

        if ($cashPaid <= 0) {
            return;
        }

        $payableLedgerId = (int) ($settlement->payable_id ?: $driverSuspenseLedgerId);

        /*
         * Important:
         * আপনার settlement table এ আলাদা payment_head_id নাই।
         * তাই আপাতত receivable_id কে cash/bank payment ledger হিসেবে use করা হলো।
         * Best হবে পরে payment_head_id column add করা।
         */
        $paymentLedgerId = (int) ($settlement->receivable_id ?? 0);

        if (!$paymentLedgerId) {
            throw ValidationException::withMessages([
                'payment_head_id' => [
                    'Cash paid to driver আছে, কিন্তু payment ledger নেই. receivable_id দিন অথবা payment_head_id column add করুন.'
                ],
            ]);
        }

        $note = "Trip Settlement | Cash paid to driver | Settlement ID: {$settlement->id}";

        // DR Driver Payable / Driver Suspense
        $this->createTransactionAndUpdateBalance(
            chartOfHeadId: $payableLedgerId,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherType: $this->voucherType,
            voucherDate: $voucherDate,
            note: $note . ' | DR driver payable',
            debit: $cashPaid,
            credit: 0
        );

        // CR Cash/Bank
        $this->createTransactionAndUpdateBalance(
            chartOfHeadId: $paymentLedgerId,
            companyId: $companyId,
            voucherNo: $voucherNo,
            voucherType: $this->voucherType,
            voucherDate: $voucherDate,
            note: $note . ' | CR cash/bank',
            debit: 0,
            credit: $cashPaid
        );
    }

    private function markSelectedSuspenseAmountsAsSettled(TripSuspenseSettlement $settlement): void
    {
        $suspenseDetails = $settlement->details
            ->filter(fn ($d) => strtolower((string) $d->source_type) === 'suspense_issue')
            ->values();

        foreach ($suspenseDetails as $detail) {
            $amount = (float) ($detail->amount ?? 0);

            TripSuspenseIssue::where('id', (int) $detail->source_id)
                ->update([
                    'settled_amount'   => $amount,
                    'remaining_amount' => 0,
                    'settled_at'       => now(),
                    'status'           => 'settled',
                    'app_by'           => auth()->id(),
                    'updated_at'       => now(),
                ]);
        }
    }

    private function getExpenseOrFuelHeadId(string $sourceType, int $sourceId): ?int
    {
        if ($sourceType === 'trip_expense') {
            $expense = TripExpense::where('id', $sourceId)
                ->lockForUpdate()
                ->first();

            return $expense?->expense_head_id ? (int) $expense->expense_head_id : null;
        }

        if ($sourceType === 'trip_fuel') {
            $fuel = TripFuelDetail::where('id', $sourceId)
                ->lockForUpdate()
                ->first();

            return $fuel?->head_id ? (int) $fuel->head_id : null;
        }

        return null;
    }

    private function getDriverSuspenseLedgerId(TripSuspenseSettlement $settlement): int
    {
        // 1. selected suspense issue থেকে account_head
        $suspenseDetail = $settlement->details
            ->first(fn ($d) => strtolower((string) $d->source_type) === 'suspense_issue');

        if ($suspenseDetail) {
            $ledgerId = TripSuspenseIssue::where('id', (int) $suspenseDetail->source_id)
                ->value('account_head');

            if ($ledgerId) {
                return (int) $ledgerId;
            }
        }

        // 2. settlement suspense relation
        if ($settlement->suspense && $settlement->suspense->account_head) {
            return (int) $settlement->suspense->account_head;
        }

        // 3. trip/driver/vehicle wise latest suspense
        $ledgerId = TripSuspenseIssue::where('trip_id', $settlement->trip_id)
            ->where('driver_id', $settlement->driver_id)
            ->where('vehicle_id', $settlement->vehicle_id)
            ->whereNotNull('account_head')
            ->latest('id')
            ->value('account_head');

        if ($ledgerId) {
            return (int) $ledgerId;
        }

        // 4. driver ledger fallback
        $ledgerId = DB::table('account_ledger_name')
            ->whereRaw('"partyType" = ?', ['E'])
            ->whereRaw('"partyId" = ?', [(int) $settlement->driver_id])
            ->whereNull('deleted_at')
            ->value('id');

        if (!$ledgerId) {
            throw ValidationException::withMessages([
                'driver_ledger' => [
                    'Driver suspense ledger not found in account_ledger_name.'
                ],
            ]);
        }

        return (int) $ledgerId;
    }

    private function createTransactionAndUpdateBalance(
        int $chartOfHeadId,
        int $companyId,
        string $voucherNo,
        string $voucherType,
        string $voucherDate,
        string $note,
        float $debit,
        float $credit
    ): void {
        $debit  = round($debit, 2);
        $credit = round($credit, 2);

        if ($debit <= 0 && $credit <= 0) {
            return;
        }

        DB::table('transactions')->insert([
            'chartOfHeadId' => $chartOfHeadId,
            'companyId'     => $companyId,
            'voucherNo'     => $voucherNo,
            'voucherType'   => $voucherType,
            'voucherDate'   => $voucherDate,
            'note'          => $note,
            'debit'         => $debit,
            'credit'        => $credit,
            'status'        => 1,
            'createdBy'     => auth()->id(),
            'modifiedBy'    => auth()->id(),
            'created_at'    => now(),
            'updated_at'    => now(),
        ]);

        if ($debit > 0) {
            DB::table('account_ledger_name')
                ->where('id', $chartOfHeadId)
                ->increment('current_balance', $debit);
        }

        if ($credit > 0) {
            DB::table('account_ledger_name')
                ->where('id', $chartOfHeadId)
                ->decrement('current_balance', $credit);
        }
    }

    private function alreadyPosted(string $voucherNo): bool
    {
        return DB::table('transactions')
            ->where('voucherNo', $voucherNo)
            ->where('voucherType', $this->voucherType)
            ->exists();
    }

    private function getCompanyIdFromTrip(int $tripId): int
    {
        $trip = DB::table('t_trips')
            ->where('id', $tripId)
            ->first();

        $companyId = $trip->companyId
            ?? $trip->company_id
            ?? auth()->user()->company_id
            ?? null;

        if (!$companyId) {
            throw ValidationException::withMessages([
                'trip_id' => ['Company id not found from trip.'],
            ]);
        }

        return (int) $companyId;
    }

    private function settlementVoucherNo(TripSuspenseSettlement $settlement): string
    {
        return 'TSS' . date('ym') . str_pad((string) $settlement->id, 4, '0', STR_PAD_LEFT);
    }

    private function dateOnly($date): string
    {
        return date('Y-m-d', strtotime((string) $date));
    }
}