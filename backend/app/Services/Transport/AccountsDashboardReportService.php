<?php

namespace App\Services\Transport;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AccountsDashboardReportService
{
    public function report(array $filters): array
    {
        [$start, $end] = $this->dateRange($filters);

        $transactions = $this->transactions($filters, $start, $end);
        $bankRows     = $this->bankTransactions($filters, $start, $end);
        $dealerRows   = $this->dealerLedgers($filters);
        $receiveRows  = $this->paymentReceives($filters, $start, $end);

        $summary = $this->summary($transactions, $bankRows, $dealerRows, $receiveRows);

        return [
            'filters' => [
                'startDate' => Carbon::parse($start)->toDateString(),
                'endDate' => Carbon::parse($end)->toDateString(),
                'companyId' => $filters['companyId'] ?? null,
                'sectorId' => $filters['sectorId'] ?? null,
                'dealerGroup' => $filters['dealerGroup'] ?? null,
                'dealerId' => $filters['dealerId'] ?? null,
                'ledgerId' => $filters['ledgerId'] ?? null,
                'status' => $filters['status'] ?? null,
            ],

            'cards' => $this->cards($summary),

            'summary' => $summary,

            'incomeExpense' => [
                'cards' => $this->incomeExpenseCards($summary),
                'headWiseIncome' => $this->headWiseByClass($transactions, ['income', 'revenue']),
                'headWiseExpense' => $this->headWiseByClass($transactions, ['expense', 'cost']),
            ],

            'cashBank' => [
                'cards' => $this->cashBankCards($summary),
                'bankWise' => $this->bankWise($bankRows),
                'cashBankFlow' => $this->cashBankFlow($bankRows),
            ],

            'receivablePayable' => [
                'cards' => $this->receivablePayableCards($summary),
                'topReceivable' => $this->topReceivable($dealerRows),
                'topPayable' => $this->topPayable($dealerRows),
                'dealerGroupWise' => $this->dealerGroupWise($dealerRows),
            ],

            'paymentReceive' => [
                'cards' => $this->paymentReceiveCards($receiveRows),
                'paymentModeWise' => $this->paymentModeWise($receiveRows),
                'paymentForWise' => $this->paymentForWise($receiveRows),
                'recentReceives' => $this->recentReceives($receiveRows, (int) ($filters['limit'] ?? 50)),
            ],

            'charts' => [
                'monthlyIncomeExpense' => $this->monthlyIncomeExpense($transactions),
                'topIncomeHeads' => $this->topHeads($transactions, ['income', 'revenue'], 10),
                'topExpenseHeads' => $this->topHeads($transactions, ['expense', 'cost'], 10),
                'bankWise' => $this->bankWise($bankRows),
                'dealerGroupWise' => $this->dealerGroupWise($dealerRows),
            ],

            'recentTransactions' => $this->recentTransactions($transactions, (int) ($filters['limit'] ?? 50)),

            'data' => [
                'transactions' => $this->recentTransactions($transactions, (int) ($filters['limit'] ?? 50)),
                'topReceivable' => $this->topReceivable($dealerRows),
                'topPayable' => $this->topPayable($dealerRows),
            ],
        ];
    }

    private function dateRange(array $filters): array
    {
        $start = !empty($filters['startDate'])
            ? Carbon::parse($filters['startDate'])->startOfDay()
            : now()->subMonth()->startOfDay();

        $end = !empty($filters['endDate'])
            ? Carbon::parse($filters['endDate'])->endOfDay()
            : now()->endOfDay();

        return [
            $start->toDateTimeString(),
            $end->toDateTimeString(),
        ];
    }

    private function transactions(array $filters, string $start, string $end): Collection
    {
        /*
         | transactions view e column name project wise different hote pare.
         | Tai date/debit/credit/status column detect kore query kora hoyeche.
        */

        $view = 'view_all_chart_of_head_transactions';

        $dateCol   = $this->firstExistingColumn($view, ['transactionDate', 'trDate', 'date', 'voucherDate', 'created_at']);
        $debitCol  = $this->firstExistingColumn($view, ['debit', 'debitAmount', 'drAmount']);
        $creditCol = $this->firstExistingColumn($view, ['credit', 'creditAmount', 'crAmount']);
        $amountCol = $this->firstExistingColumn($view, ['amount', 'transactionAmount']);
        $statusCol = $this->firstExistingColumn($view, ['status']);

        $dateExpr   = $dateCol ? "t.\"{$dateCol}\"" : 't.created_at';
        $debitExpr  = $debitCol ? "COALESCE(t.\"{$debitCol}\", 0)" : '0';
        $creditExpr = $creditCol ? "COALESCE(t.\"{$creditCol}\", 0)" : '0';

        if (!$debitCol && !$creditCol && $amountCol) {
            $debitExpr = "CASE WHEN COALESCE(t.\"{$amountCol}\", 0) > 0 THEN COALESCE(t.\"{$amountCol}\", 0) ELSE 0 END";
            $creditExpr = "CASE WHEN COALESCE(t.\"{$amountCol}\", 0) < 0 THEN ABS(COALESCE(t.\"{$amountCol}\", 0)) ELSE 0 END";
        }

        $q = DB::table('view_all_chart_of_head_transactions as t')
            ->leftJoin('chartof_account_view as coa', 'coa.id', '=', 't.chartOfHeadId')
            ->selectRaw("
                t.id,
                t.\"companyId\" AS company_id,
                t.\"chartOfHeadId\" AS ledger_id,

                MAX(t.name::text) AS ledger_name,
                MAX(t.code::text) AS ledger_code,
                MAX(t.\"partyId\") AS party_id,
                MAX(t.\"partyType\"::text) AS party_type,
                MAX(t.companyName::text) AS company_name,

                MAX(coa.\"className\"::text) AS class_name,
                MAX(coa.\"groupName\"::text) AS group_name,
                MAX(coa.\"subGroupName\"::text) AS sub_group_name,

                MAX({$dateExpr}) AS transaction_date,

                COALESCE(SUM({$debitExpr}), 0) AS debit,
                COALESCE(SUM({$creditExpr}), 0) AS credit
            ")
            ->whereBetween(DB::raw($dateExpr), [$start, $end])
            ->groupBy('t.id', 't.companyId', 't.chartOfHeadId');

        if (!empty($filters['companyId'])) {
            $q->whereRaw('t."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['ledgerId'])) {
            $q->whereRaw('t."chartOfHeadId" = ?', [$filters['ledgerId']]);
        }

        if (!empty($filters['status']) && $statusCol) {
            $q->whereRaw("LOWER(t.\"{$statusCol}\"::text) = ?", [strtolower($filters['status'])]);
        }

        return $q
            ->orderByRaw("MAX({$dateExpr}) DESC")
            ->get();
    }

    private function bankTransactions(array $filters, string $start, string $end): Collection
    {
        $view = 'view_bank_transactions';

        $dateCol   = $this->firstExistingColumn($view, ['transactionDate', 'trDate', 'date', 'voucherDate', 'created_at']);
        $debitCol  = $this->firstExistingColumn($view, ['debit', 'debitAmount', 'drAmount']);
        $creditCol = $this->firstExistingColumn($view, ['credit', 'creditAmount', 'crAmount']);
        $amountCol = $this->firstExistingColumn($view, ['amount', 'transactionAmount']);
        $statusCol = $this->firstExistingColumn($view, ['status']);

        $dateExpr   = $dateCol ? "b.\"{$dateCol}\"" : 'b.created_at';
        $debitExpr  = $debitCol ? "COALESCE(b.\"{$debitCol}\", 0)" : '0';
        $creditExpr = $creditCol ? "COALESCE(b.\"{$creditCol}\", 0)" : '0';

        if (!$debitCol && !$creditCol && $amountCol) {
            $debitExpr = "CASE WHEN COALESCE(b.\"{$amountCol}\", 0) > 0 THEN COALESCE(b.\"{$amountCol}\", 0) ELSE 0 END";
            $creditExpr = "CASE WHEN COALESCE(b.\"{$amountCol}\", 0) < 0 THEN ABS(COALESCE(b.\"{$amountCol}\", 0)) ELSE 0 END";
        }

        $q = DB::table('view_bank_transactions as b')
            ->selectRaw("
                b.\"chartOfHeadId\" AS bank_id,
                MAX(b.bankName::text) AS bank_name,
                MAX(b.bankCode::text) AS bank_code,
                MAX(b.currentBalance) AS current_balance,
                MAX(b.companyName::text) AS company_name,
                MAX({$dateExpr}) AS transaction_date,
                COALESCE(SUM({$debitExpr}), 0) AS debit,
                COALESCE(SUM({$creditExpr}), 0) AS credit
            ")
            ->whereBetween(DB::raw($dateExpr), [$start, $end])
            ->groupByRaw('b."chartOfHeadId"');

        if (!empty($filters['companyId'])) {
            $q->whereRaw('b."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['status']) && $statusCol) {
            $q->whereRaw("LOWER(b.\"{$statusCol}\"::text) = ?", [strtolower($filters['status'])]);
        }

        return $q
            ->orderByDesc(DB::raw("COALESCE(SUM({$debitExpr}), 0) + COALESCE(SUM({$creditExpr}), 0)"))
            ->get();
    }

    private function dealerLedgers(array $filters): Collection
    {
        $excludedGroups = $this->excludedDealerGroups();

        $q = DB::table('dealer_account_ledger_view as dl')
            ->leftJoin('dealer_view as dv', 'dv.dealer_id', '=', 'dl.dealerId')
            ->selectRaw('
                dl."dealerId" AS dealer_id,
                dl."chartOfHeadId" AS ledger_id,

                MAX(dl."tradeName"::text) AS trade_name,
                MAX(dl."dealerCode"::text) AS dealer_code,
                MAX(dl."dealerType"::text) AS dealer_type,
                MAX(dl."dealerGroup"::text) AS dealer_group,

                MAX(dv.zone_name::text) AS zone_name,
                MAX(dv.district_name::text) AS district_name,
                MAX(dv.phone::text) AS phone,
                MAX(dv.status::text) AS status,

                COALESCE(MAX(dl.current_balance), 0) AS current_balance,
                COALESCE(MAX(dl."chicksCurrentBalance"), 0) AS chicks_current_balance,
                COALESCE(MAX(dl."othersPCurrentBalance"), 0) AS others_current_balance
            ')

            // only active dealer data
            ->whereRaw("LOWER(COALESCE(dv.status::text, '')) = ?", ['active'])

            // excluded dealer groups
            ->where(function ($q) use ($excludedGroups) {
                $q->whereRaw('dl."dealerGroup" IS NULL')
                    ->orWhereRaw(
                        'LOWER(TRIM(dl."dealerGroup"::text)) NOT IN (?, ?, ?, ?)',
                        $excludedGroups
                    );
            })
            ->groupByRaw('dl."dealerId", dl."chartOfHeadId"');

        if (!empty($filters['dealerGroup'])) {
            $dealerGroup = strtolower(trim($filters['dealerGroup']));

            // excluded group request pathale empty result dibe
            if (in_array($dealerGroup, $excludedGroups, true)) {
                $q->whereRaw('1 = 0');
            } else {
                $q->whereRaw(
                    'LOWER(TRIM(dl."dealerGroup"::text)) = ?',
                    [$dealerGroup]
                );
            }
        }

        if (!empty($filters['dealerId'])) {
            $q->whereRaw('dl."dealerId" = ?', [$filters['dealerId']]);
        }

        return $q
            ->orderByDesc('current_balance')
            ->get();
    }

    private function paymentReceives(array $filters, string $start, string $end): Collection
    {
        $q = DB::table('view_payment_receive_infos as pr')
            ->selectRaw('
                pr.id,
                pr."voucherNo" AS voucher_no,
                pr."companyId" AS company_id,
                pr.companyName AS company_name,
                pr."chartOfHeadId" AS dealer_id,
                pr.chartOfHeadName AS dealer_name,
                pr.amount,
                pr."recDate" AS receive_date,
                pr."paymentMode" AS payment_mode,
                pr."paymentFor" AS payment_for,
                pr.paymentForName AS payment_for_name,
                pr."invoiceType" AS invoice_type,
                pr.bankName AS bank_name,
                pr.status,
                pr.createdByName AS created_by_name,
                pr.appByName AS approved_by_name,
                pr.note
            ')
            ->whereBetween('pr.recDate', [
                Carbon::parse($start)->toDateString(),
                Carbon::parse($end)->toDateString(),
            ])

            // only approved payment receive data
            // status 1 = approved
            ->whereRaw('pr.status::text = ?', ['1']);

        if (!empty($filters['companyId'])) {
            $q->whereRaw('pr."companyId" = ?', [$filters['companyId']]);
        }

        if (!empty($filters['dealerId'])) {
            $q->whereRaw('pr."chartOfHeadId" = ?', [$filters['dealerId']]);
        }

        return $q
            ->orderByDesc('pr.recDate')
            ->get();
    }

    private function summary(Collection $transactions, Collection $bankRows, Collection $dealerRows, Collection $receiveRows): array
    {
        $income = $this->sumByClass($transactions, ['income', 'revenue']);
        $expense = $this->sumByClass($transactions, ['expense', 'cost']);

        $profitLoss = $income - $expense;

        $customerReceivable = $dealerRows
            ->filter(fn ($row) => strtolower((string) $row->dealer_group) === 'customer')
            ->sum(fn ($row) => max((float) $row->current_balance, 0));

        $supplierPayable = $dealerRows
            ->filter(fn ($row) => in_array(strtolower((string) $row->dealer_group), ['supplier', 'service', 'transporter'], true))
            ->sum(fn ($row) => max((float) $row->current_balance, 0));

        return [
            'totalDebit' => round((float) $transactions->sum(fn ($row) => (float) $row->debit), 2),
            'totalCredit' => round((float) $transactions->sum(fn ($row) => (float) $row->credit), 2),

            'totalIncome' => round((float) $income, 2),
            'totalExpense' => round((float) $expense, 2),
            'netProfitLoss' => round((float) $profitLoss, 2),
            'profit' => round((float) max($profitLoss, 0), 2),
            'loss' => round((float) abs(min($profitLoss, 0)), 2),

            'totalReceivable' => round((float) $customerReceivable, 2),
            'totalPayable' => round((float) $supplierPayable, 2),

            'bankIn' => round((float) $bankRows->sum(fn ($row) => (float) $row->debit), 2),
            'bankOut' => round((float) $bankRows->sum(fn ($row) => (float) $row->credit), 2),
            'bankBalance' => round((float) $bankRows->sum(fn ($row) => (float) $row->current_balance), 2),

            'totalCollection' => round((float) $receiveRows->sum(fn ($row) => (float) $row->amount), 2),
            'totalReceiveVoucher' => $receiveRows->count(),

            'totalTransactions' => $transactions->count(),
            'totalDealers' => $dealerRows->count(),
            'customerCount' => $dealerRows->filter(fn ($row) => strtolower((string) $row->dealer_group) === 'customer')->count(),
            'supplierCount' => $dealerRows->filter(fn ($row) => strtolower((string) $row->dealer_group) === 'supplier')->count(),
        ];
    }

    private function cards(array $summary): array
    {
        return [
            ['key' => 'totalIncome', 'label' => 'Total Income', 'value' => $summary['totalIncome']],
            ['key' => 'totalExpense', 'label' => 'Total Expense', 'value' => $summary['totalExpense']],
            ['key' => 'profit', 'label' => 'Profit', 'value' => $summary['profit']],
            ['key' => 'loss', 'label' => 'Loss', 'value' => $summary['loss']],
            ['key' => 'totalReceivable', 'label' => 'Receivable', 'value' => $summary['totalReceivable']],
            ['key' => 'totalPayable', 'label' => 'Payable', 'value' => $summary['totalPayable']],
            ['key' => 'bankBalance', 'label' => 'Bank Balance', 'value' => $summary['bankBalance']],
            ['key' => 'totalCollection', 'label' => 'Collection', 'value' => $summary['totalCollection']],
        ];
    }

    private function incomeExpenseCards(array $summary): array
    {
        return [
            ['key' => 'income', 'label' => 'Income', 'value' => $summary['totalIncome']],
            ['key' => 'expense', 'label' => 'Expense', 'value' => $summary['totalExpense']],
            ['key' => 'profit', 'label' => 'Profit', 'value' => $summary['profit']],
            ['key' => 'loss', 'label' => 'Loss', 'value' => $summary['loss']],
        ];
    }

    private function cashBankCards(array $summary): array
    {
        return [
            ['key' => 'bankIn', 'label' => 'Bank In', 'value' => $summary['bankIn']],
            ['key' => 'bankOut', 'label' => 'Bank Out', 'value' => $summary['bankOut']],
            ['key' => 'bankBalance', 'label' => 'Bank Balance', 'value' => $summary['bankBalance']],
        ];
    }

    private function receivablePayableCards(array $summary): array
    {
        return [
            ['key' => 'totalReceivable', 'label' => 'Customer Receivable', 'value' => $summary['totalReceivable']],
            ['key' => 'totalPayable', 'label' => 'Supplier Payable', 'value' => $summary['totalPayable']],
            ['key' => 'customerCount', 'label' => 'Customers', 'value' => $summary['customerCount']],
            ['key' => 'supplierCount', 'label' => 'Suppliers', 'value' => $summary['supplierCount']],
        ];
    }

    private function paymentReceiveCards(Collection $rows): array
    {
        return [
            ['key' => 'totalReceive', 'label' => 'Total Receive', 'value' => round((float) $rows->sum(fn ($row) => (float) $row->amount), 2)],
            ['key' => 'totalVoucher', 'label' => 'Receive Voucher', 'value' => $rows->count()],
        ];
    }

    private function sumByClass(Collection $transactions, array $classes): float
    {
        return (float) $transactions
            ->filter(function ($row) use ($classes) {
                $class = strtolower((string) $row->class_name);
                $group = strtolower((string) $row->group_name);
                $subGroup = strtolower((string) $row->sub_group_name);

                foreach ($classes as $item) {
                    if (
                        str_contains($class, $item) ||
                        str_contains($group, $item) ||
                        str_contains($subGroup, $item)
                    ) {
                        return true;
                    }
                }

                return false;
            })
            ->sum(fn ($row) => max((float) $row->credit, (float) $row->debit));
    }

    private function headWiseByClass(Collection $transactions, array $classes, int $limit = 10): array
    {
        return $transactions
            ->filter(function ($row) use ($classes) {
                $class = strtolower((string) $row->class_name);
                $group = strtolower((string) $row->group_name);
                $subGroup = strtolower((string) $row->sub_group_name);

                foreach ($classes as $item) {
                    if (
                        str_contains($class, $item) ||
                        str_contains($group, $item) ||
                        str_contains($subGroup, $item)
                    ) {
                        return true;
                    }
                }

                return false;
            })
            ->groupBy(fn ($row) => $row->ledger_name ?: 'Unknown')
            ->map(fn ($rows, $name) => [
                'headName' => $name,
                'debit' => round((float) $rows->sum(fn ($row) => (float) $row->debit), 2),
                'credit' => round((float) $rows->sum(fn ($row) => (float) $row->credit), 2),
                'amount' => round((float) $rows->sum(fn ($row) => max((float) $row->credit, (float) $row->debit)), 2),
            ])
            ->sortByDesc('amount')
            ->take($limit)
            ->values()
            ->toArray();
    }

    private function topHeads(Collection $transactions, array $classes, int $limit = 10): array
    {
        return $this->headWiseByClass($transactions, $classes, $limit);
    }

    private function bankWise(Collection $bankRows): array
    {
        return $bankRows
            ->map(fn ($row) => [
                'bankId' => $row->bank_id,
                'bankName' => $row->bank_name,
                'bankCode' => $row->bank_code,
                'debit' => round((float) $row->debit, 2),
                'credit' => round((float) $row->credit, 2),
                'currentBalance' => round((float) $row->current_balance, 2),
            ])
            ->values()
            ->toArray();
    }

    private function cashBankFlow(Collection $bankRows): array
    {
        return [
            ['label' => 'Bank In', 'value' => round((float) $bankRows->sum(fn ($row) => (float) $row->debit), 2)],
            ['label' => 'Bank Out', 'value' => round((float) $bankRows->sum(fn ($row) => (float) $row->credit), 2)],
            ['label' => 'Bank Balance', 'value' => round((float) $bankRows->sum(fn ($row) => (float) $row->current_balance), 2)],
        ];
    }

    private function topReceivable(Collection $dealerRows, int $limit = 10): array
    {
        return $dealerRows
            ->filter(fn ($row) => strtolower((string) $row->dealer_group) === 'customer')
            ->filter(fn ($row) => (float) $row->current_balance > 0)
            ->sortByDesc(fn ($row) => (float) $row->current_balance)
            ->take($limit)
            ->map(fn ($row) => $this->dealerRow($row))
            ->values()
            ->toArray();
    }

    private function topPayable(Collection $dealerRows, int $limit = 10): array
    {
        return $dealerRows
            ->filter(fn ($row) => in_array(strtolower((string) $row->dealer_group), ['supplier', 'service', 'transporter'], true))
            ->filter(fn ($row) => (float) $row->current_balance > 0)
            ->sortByDesc(fn ($row) => (float) $row->current_balance)
            ->take($limit)
            ->map(fn ($row) => $this->dealerRow($row))
            ->values()
            ->toArray();
    }

    private function dealerGroupWise(Collection $dealerRows): array
    {
        $excludedGroups = $this->excludedDealerGroups();

        return $dealerRows
            ->filter(function ($row) use ($excludedGroups) {
                $group = strtolower(trim((string) $row->dealer_group));

                return !in_array($group, $excludedGroups, true);
            })
            ->groupBy(fn ($row) => $row->dealer_group ?: 'Unknown')
            ->map(fn ($rows, $group) => [
                'dealerGroup' => $group,
                'count' => $rows->count(),
                'balance' => round((float) $rows->sum(fn ($row) => (float) $row->current_balance), 2),
            ])
            ->sortByDesc('balance')
            ->values()
            ->toArray();
    }

    private function dealerRow($row): array
    {
        return [
            'dealerId' => $row->dealer_id,
            'ledgerId' => $row->ledger_id,
            'dealerCode' => $row->dealer_code,
            'tradeName' => $row->trade_name,
            'dealerGroup' => $row->dealer_group,
            'zoneName' => $row->zone_name,
            'districtName' => $row->district_name,
            'phone' => $row->phone,
            'currentBalance' => round((float) $row->current_balance, 2),
            'chicksCurrentBalance' => round((float) $row->chicks_current_balance, 2),
            'othersCurrentBalance' => round((float) $row->others_current_balance, 2),
        ];
    }

    private function paymentModeWise(Collection $rows): array
    {
        return $rows
            ->groupBy(fn ($row) => $row->payment_mode ?: 'Unknown')
            ->map(fn ($items, $mode) => [
                'paymentMode' => $mode,
                'count' => $items->count(),
                'amount' => round((float) $items->sum(fn ($row) => (float) $row->amount), 2),
            ])
            ->sortByDesc('amount')
            ->values()
            ->toArray();
    }

    private function paymentForWise(Collection $rows): array
    {
        return $rows
            ->groupBy(fn ($row) => $row->payment_for_name ?: 'Unknown')
            ->map(fn ($items, $name) => [
                'paymentFor' => $name,
                'count' => $items->count(),
                'amount' => round((float) $items->sum(fn ($row) => (float) $row->amount), 2),
            ])
            ->sortByDesc('amount')
            ->values()
            ->toArray();
    }

    private function monthlyIncomeExpense(Collection $transactions): array
    {
        return $transactions
            ->groupBy(fn ($row) => $row->transaction_date ? Carbon::parse($row->transaction_date)->format('Y-m') : 'Unknown')
            ->map(function ($rows, $month) {
                $income = $this->sumByClass($rows, ['income', 'revenue']);
                $expense = $this->sumByClass($rows, ['expense', 'cost']);

                return [
                    'month' => $month,
                    'income' => round((float) $income, 2),
                    'expense' => round((float) $expense, 2),
                    'profit' => round((float) max($income - $expense, 0), 2),
                    'loss' => round((float) abs(min($income - $expense, 0)), 2),
                ];
            })
            ->sortKeys()
            ->values()
            ->toArray();
    }

    private function recentTransactions(Collection $transactions, int $limit = 50): array
    {
        return $transactions
            ->sortByDesc('transaction_date')
            ->take($limit)
            ->map(fn ($row) => [
                'id' => $row->id,
                'transactionDate' => $row->transaction_date,
                'companyId' => $row->company_id,
                'companyName' => $row->company_name,
                'ledgerId' => $row->ledger_id,
                'ledgerName' => $row->ledger_name,
                'ledgerCode' => $row->ledger_code,
                'className' => $row->class_name,
                'groupName' => $row->group_name,
                'subGroupName' => $row->sub_group_name,
                'partyId' => $row->party_id,
                'partyType' => $row->party_type,
                'debit' => round((float) $row->debit, 2),
                'credit' => round((float) $row->credit, 2),
            ])
            ->values()
            ->toArray();
    }

    private function recentReceives(Collection $rows, int $limit = 50): array
    {
        return $rows
            ->take($limit)
            ->map(fn ($row) => [
                'id' => $row->id,
                'voucherNo' => $row->voucher_no,
                'companyId' => $row->company_id,
                'companyName' => $row->company_name,
                'dealerId' => $row->dealer_id,
                'dealerName' => $row->dealer_name,
                'amount' => round((float) $row->amount, 2),
                'receiveDate' => $row->receive_date,
                'paymentMode' => $row->payment_mode,
                'paymentFor' => $row->payment_for_name,
                'invoiceType' => $row->invoice_type,
                'bankName' => $row->bank_name,
                'status' => $row->status,
            ])
            ->values()
            ->toArray();
    }

    private function firstExistingColumn(string $table, array $columns): ?string
    {
        foreach ($columns as $column) {
            if (Schema::hasColumn($table, $column)) {
                return $column;
            }
        }

        return null;
    }

    private function excludedDealerGroups(): array
    {
        return [
            'feed and chicks',
            'egg',
            'feed',
            'chicks',
        ];
    }
}