<?php

namespace App\Services\Transport;

use App\Models\TripSuspenseIssue;
use App\Models\TTrip;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TripSuspenseIssueStatusService
{
    public function updateStatus(int $id, array $payload): array
    {
        return DB::transaction(function () use ($id, $payload) {
            $data = TripSuspenseIssue::lockForUpdate()->findOrFail($id);

            $oldStatus = $this->normalizeStatus($data->status);
            $newStatus = $this->normalizeStatus($payload['status'] ?? $data->status);

            if ($oldStatus === 'approved' && $newStatus !== 'approved') {
                throw ValidationException::withMessages([
                    'status' => ['Approved record status cannot be changed.']
                ]);
            }

            if ($oldStatus === 'declined' && $newStatus === 'approved') {
                throw ValidationException::withMessages([
                    'status' => ['Declined record cannot be approved.']
                ]);
            }

            $data->advance_amount = $payload['advance_amount'];

            if (array_key_exists('payment_method', $payload)) {
                $data->payment_method = $payload['payment_method'];
            }

            if (array_key_exists('paymentHead_id', $payload)) {
                $data->paymentHead_id = $payload['paymentHead_id'];
            }

            if (array_key_exists('account_head', $payload) && !empty($payload['account_head'])) {
                $data->account_head = $payload['account_head'];
            }

            $data->status = $newStatus;
            $data->app_by = auth()->id();
            $data->save();

            $this->reverseTransactionsIfExists($data->voucher_number);

            if ($newStatus === 'approved') {
                if (empty($data->account_head)) {
                    throw ValidationException::withMessages([
                        'account_head' => ['Suspense ledger is required for approval.']
                    ]);
                }

                if (empty($data->paymentHead_id)) {
                    throw ValidationException::withMessages([
                        'paymentHead_id' => ['Payment head ledger is required for approval.']
                    ]);
                }

                $amount = (float) $data->advance_amount;

                if ($amount <= 0) {
                    throw ValidationException::withMessages([
                        'advance_amount' => ['Advance amount must be greater than 0.']
                    ]);
                }

                $bankLedgerId = $this->getBankLedgerIdFromAccountLedger((int) $data->paymentHead_id);

                if ((int) $data->account_head === (int) $bankLedgerId) {
                    throw ValidationException::withMessages([
                        'paymentHead_id' => ['Suspense ledger and bank ledger cannot be same.']
                    ]);
                }

                $companyId = $this->getCompanyIdFromTrip((int) $data->trip_id);

                $tripTitle = optional($data->trip)->tripTitle ?? 'Trip';
                $note = 'Trip Suspense Issue | ' . $tripTitle . ' | Voucher: ' . $data->voucher_number;

                // DR = suspense ledger
                DB::table('transactions')->insert([
                    'chartOfHeadId' => $data->account_head,
                    'companyId'     => $companyId,
                    'voucherNo'     => $data->voucher_number,
                    'voucherType'   => 'TripSuspenseIssue',
                    'voucherDate'   => $data->issue_date,
                    'note'          => $note . ' | DR suspense ledger',
                    'debit'         => $amount,
                    'credit'        => 0,
                    'status'        => 1,
                    'createdBy'     => auth()->id(),
                    'modifiedBy'    => auth()->id(),
                    'created_at'    => now(),
                    'updated_at'    => now(),
                ]);

                // CR = bank ledger
                DB::table('transactions')->insert([
                    'chartOfHeadId' => $bankLedgerId,
                    'companyId'     => $companyId,
                    'voucherNo'     => $data->voucher_number,
                    'voucherType'   => 'TripSuspenseIssue',
                    'voucherDate'   => $data->issue_date,
                    'note'          => $note . ' | CR bank ledger',
                    'debit'         => 0,
                    'credit'        => $amount,
                    'status'        => 1,
                    'createdBy'     => auth()->id(),
                    'modifiedBy'    => auth()->id(),
                    'created_at'    => now(),
                    'updated_at'    => now(),
                ]);

                DB::table('account_ledger_name')
                    ->where('id', $data->account_head)
                    ->increment('current_balance', $amount);

                DB::table('account_ledger_name')
                    ->where('id', $bankLedgerId)
                    ->decrement('current_balance', $amount);
            }

            $approvedTotal = TripSuspenseIssue::where('trip_id', $data->trip_id)
                ->where('driver_id', $data->driver_id)
                ->where('vehicle_id', $data->vehicle_id)
                ->whereRaw('LOWER(TRIM(status)) = ?', ['approved'])
                ->sum('advance_amount');

            TTrip::where('id', $data->trip_id)
                ->where('driverId', $data->driver_id)
                ->where('vehicleId', $data->vehicle_id)
                ->update([
                    'tripSuspensAmount' => $approvedTotal
                ]);

            $data->load([
                'trip',
                'employee',
                'vehicle',
                'accountLedgerName',
                'bank',
                'createdBy',
                'approvedBy',
            ]);

            return [
                'data' => $data,
                'tripSuspensAmount' => $approvedTotal,
            ];
        });
    }

    private function reverseTransactionsIfExists(?string $voucherNo): void
    {
        if (!$voucherNo) {
            return;
        }

        $oldTransactions = DB::table('transactions')
            ->where('voucherNo', $voucherNo)
            ->where('voucherType', 'TripSuspenseIssue')
            ->lockForUpdate()
            ->get();

        if ($oldTransactions->isEmpty()) {
            return;
        }

        foreach ($oldTransactions as $tr) {
            $debit  = (float) ($tr->debit ?? 0);
            $credit = (float) ($tr->credit ?? 0);

            if ($debit > 0) {
                DB::table('account_ledger_name')
                    ->where('id', $tr->chartOfHeadId)
                    ->decrement('current_balance', $debit);
            }

            if ($credit > 0) {
                DB::table('account_ledger_name')
                    ->where('id', $tr->chartOfHeadId)
                    ->increment('current_balance', $credit);
            }
        }

        DB::table('transactions')
            ->where('voucherNo', $voucherNo)
            ->where('voucherType', 'TripSuspenseIssue')
            ->delete();
    }

    // private function getBankLedgerIdFromAccountLedger(int $bankId): int
    // {
    //     $bankExists = DB::table('bank_lists')
    //         ->where('id', $bankId)
    //         ->exists();

    //     if (!$bankExists) {
    //         throw ValidationException::withMessages([
    //             'paymentHead_id' => ['Selected bank not found in bank_lists.']
    //         ]);
    //     }

    //     $ledger = DB::table('account_ledger_name as al')
    //         ->join('bank_lists as b', DB::raw('b.id'), '=', DB::raw('al."partyId"'))
    //         ->whereRaw('al."partyType" = ?', ['B'])
    //         ->where('b.id', $bankId)
    //         ->selectRaw('al.id, al.name, al."partyType", al."partyId"')
    //         ->lockForUpdate()
    //         ->first();

    //     if (!$ledger) {
    //         throw ValidationException::withMessages([
    //             'paymentHead_id' => ['No bank ledger found in account_ledger_name for this bank.']
    //         ]);
    //     }

    //     return (int) $ledger->id;
    // }

    private function getBankLedgerIdFromAccountLedger(int $ledgerId): int
{
    $ledger = DB::table('account_ledger_name')
        ->where('id', $ledgerId)
        ->whereRaw('"partyType" = ?', ['B'])
        ->lockForUpdate()
        ->first();

    if (!$ledger) {
        throw ValidationException::withMessages([
            'paymentHead_id' => ['Selected payment head ledger not found in account_ledger_name with partyType B.']
        ]);
    }

    return (int) $ledger->id;
}

    private function getCompanyIdFromTrip(int $tripId): int
    {
        $trip = DB::table('t_trips')->where('id', $tripId)->first();

        $companyId = $trip->companyId
            ?? $trip->company_id
            ?? auth()->user()->company_id
            ?? null;

        if (!$companyId) {
            throw ValidationException::withMessages([
                'trip_id' => ['Company id not found from trip.']
            ]);
        }

        return (int) $companyId;
    }

    private function normalizeStatus(?string $status): string
    {
        return strtolower(trim((string) $status));
    }
}