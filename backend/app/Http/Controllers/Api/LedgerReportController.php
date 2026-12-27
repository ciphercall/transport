<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AccountLedgerName;
use App\Models\BankTransaction;
use App\Models\CompanyAndDealerBasedTransactionView;
use App\Models\Dealer;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\EggSalesOrderService;
use App\Models\AllChartOfHeadTransactionView;
class LedgerReportController extends Controller
{
    protected $eggSalesOrderService;

    public function __construct(EggSalesOrderService $eggSalesOrderService)
    {
        $this->eggSalesOrderService = $eggSalesOrderService;

    }


    public function companyWiseDealerLedgerReportOLD(Request $request, $id)
    {
        $fromDate = $request->fromDate;
        $toDate = $request->toDate;
        $previousBalance = Transaction::join('account_ledger_name', 'account_ledger_name.id', '=', 'transactions.chartOfHeadId')
            ->where([
                ['transactions.voucherDate', '<', $fromDate],
                ['transactions.companyId', '=', $id],
                ['account_ledger_name.partyType', '=', 'D']
            ])
            ->selectRaw('SUM(transactions.debit) - SUM(transactions.credit) AS balance')
            ->value('balance');
        $previousBalance = is_null($previousBalance) ? 0 : $previousBalance;
        $reportData = Transaction::join('account_ledger_name', 'account_ledger_name.id', '=', 'transactions.chartOfHeadId')
            ->leftJoin('dealers', DB::raw('dealers.id::bigint'), '=', DB::raw('account_ledger_name."partyId"::bigint'))
            ->leftJoin('companies', 'companies.id', '=', 'transactions.companyId')
            ->where([
                ['transactions.voucherDate', '>=', $fromDate],
                ['transactions.voucherDate', '<=', $toDate],
                ['transactions.companyId', $id],
                ['account_ledger_name.partyType', 'D']
            ])->select(
                'transactions.*',
                'account_ledger_name.name AS ledgerName',
                'account_ledger_name.code AS ledgerCode',
                'account_ledger_name.partyId AS dealerId',
                DB::raw("CONCAT(dealers.\"tradeName\", ' - ', dealers.\"dealerCode\") AS dealerInfo"),
                'companies.nameEn AS companyName'
            )->get();
        $data = [
            'previousBalance' => $previousBalance,
            'reportData' => $reportData
        ];
        return response()->json([
            'data' => $data
        ], 200);
    }

    public function companyWiseDealerLedgerReport(Request $request, $id)
    {
        $fromDate = $request->fromDate;
        $toDate = $request->toDate;
        $previousBalance = CompanyAndDealerBasedTransactionView::where([
            ['voucherDate', '<', $fromDate],
            ['companyId', '=', $id]
        ])
            ->selectRaw('SUM(debit) - SUM(credit) AS balance')
            ->value('balance');

        $previousBalance = is_null($previousBalance) ? 0 : $previousBalance;
        $reportData = CompanyAndDealerBasedTransactionView::where([
            ['voucherDate', '>=', $fromDate],
            ['voucherDate', '<=', $toDate],
            ['companyId', $id]
        ])->get();
        $data = [
            'previousBalance' => $previousBalance,
            'reportData' => $reportData
        ];
        return response()->json([
            'data' => $data
        ], 200);
    }

    public function bankLedgerReport(Request $request, $id)
{
    $fromDate = $request->fromDate;
    $toDate = $request->toDate;
    $companyId = $request->companyId;

    $previousBalanceQuery = BankTransaction::where([
        ['voucherDate', '<', $fromDate],
        ['chartOfHeadId', $id]
    ]);

    if ($companyId) {
        $previousBalanceQuery->where('companyId', $companyId);
    }

    $previousBalance = $previousBalanceQuery
        ->selectRaw('SUM(debit) - SUM(credit) AS balance')
        ->value('balance');

    $previousBalance = is_null($previousBalance) ? 0 : $previousBalance;

    $reportQuery = BankTransaction::where([
        ['voucherDate', '>=', $fromDate],
        ['voucherDate', '<=', $toDate],
        ['chartOfHeadId', $id]
    ]);

    if ($companyId) {
        $reportQuery->where('companyId', $companyId);
    }

    $reportData = $reportQuery
        ->select('voucherNo', 'voucherDate', 'debit', 'credit', 'note', 'voucherType', 'bankname', 'bankcode', 'companyname')
        ->get();

    $data = [
        'previousBalance' => $previousBalance,
        'reportData' => $reportData
    ];

    return response()->json([
        'data' => $data
    ], 200);
}


    public function getDealerClosingBalanceReport(Request $request)
    {
        $query = DB::table('dealer_account_ledger_view');
        // Apply dynamic filters
        $filters = ['dealerType', 'zoneId', 'dealerGroup'];
        foreach ($filters as $filter) {
            if ($request->filled($filter)) {
                $query->where("$filter", $request->$filter);
            }
        }


        $report = $query->select(
            'dealerId',
            'tradeName',
            'dealerCode',
            'dealerType',
            'zoneId',
            'dealerGroup',
            'current_balance',
            'chicksCurrentBalance',
            'othersPCurrentBalance',
            'chartOfHeadId'
        )->get();

        return response()->json([
            'data' => $report
        ], 200);
    }


//// DealerGroup wise Egg, Feed,Chicks Closing Balance
    public function getFeedDealerClosingBalanceReport(Request $request)
{
    //return $this->getDealerClosingBalanceByGroup($request, 'Feed');
    return $this->getDealerClosingBalanceByGroup($request, ['Feed', 'Feed And Chicks']);
}

public function getEggDealerClosingBalanceReport(Request $request)
{
    return $this->getDealerClosingBalanceByGroup($request, 'Egg');
}

public function getChicksDealerClosingBalanceReport(Request $request)
{
    return $this->getDealerClosingBalanceByGroup($request, dealerGroup: ['Chicks', 'Feed And Chicks']);
}


public function getSpDealerClosingBalanceReport(Request $request)
{
    return $this->getDealerClosingBalanceByGroup($request, dealerGroup: ['Supplier', 'Transporter']);
}

public function getCsDealerClosingBalanceReport(Request $request)
{
    return $this->getDealerClosingBalanceByGroup($request, dealerGroup: ['Customer', 'Partner']);
}


// with Feed And Chicks
private function getDealerClosingBalanceByGroup(Request $request, $dealerGroup)
{
    $dealerGroups = is_array($dealerGroup) ? $dealerGroup : [$dealerGroup];

    $query = DB::table('dealer_account_ledger_view as dal')
        ->leftJoin('zones as z', 'dal.zoneId', '=', 'z.id')
        ->whereIn('dal.dealerGroup', $dealerGroups);

    // Apply dynamic filters
    $filters = ['dealerId', 'dealerType', 'zoneId'];
    foreach ($filters as $filter) {
        if ($request->filled($filter)) {
            $query->where("dal.$filter", $request->$filter);
        }
    }

    $report = $query->select(
        'dal.dealerId',
        'dal.tradeName',
        'dal.dealerCode',
        'dal.dealerType',
        'dal.zoneId',
        'z.zoneName',
        'dal.dealerGroup',
        'dal.current_balance',
        'dal.chicksCurrentBalance',
        'dal.othersPCurrentBalance',
        'dal.chartOfHeadId'
    )
    ->orderBy('dal.dealerId', 'desc')
    ->get();

    return response()->json(['data' => $report], 200);
}


//
public function chartOfHeadLedgerReport(Request $request, $id, EggSalesOrderService $eggSalesOrderService)
{
    $fromDate = $request->fromDate;
    $toDate = $request->toDate;

    if (!$fromDate || !$toDate) {
        return response()->json(['message' => 'fromDate and toDate are required.'], 422);
    }

    $transactions = AllChartOfHeadTransactionView::where('chartOfHeadId', $id)
        ->whereBetween('voucherDate', [$fromDate, $toDate])
        ->orderBy('voucherDate')
        ->get();

    $previousBalance = AllChartOfHeadTransactionView::where('chartOfHeadId', $id)
        ->where('voucherDate', '<', $fromDate)
        ->selectRaw('SUM(debit) - SUM(credit) AS balance')
        ->value('balance');

    $previousBalance = is_null($previousBalance) ? 0 : $previousBalance;

    $enrichedTransactions = $transactions->map(function ($transaction) use ($eggSalesOrderService) {
        if ($transaction->voucherType === 'SalesOrder') {
            $salesOrderInfo = $eggSalesOrderService->getSalesOrderDetailsWithProducts($transaction->voucherNo, $transaction->voucherType);
            $transaction->salesOrderDetails = $salesOrderInfo;
        } else {
            $transaction->salesOrderDetails = null;
        }
        return $transaction;
    });

    return response()->json([
        'data' => [
            'previousBalance' => $previousBalance,
            'reportData' => $enrichedTransactions
        ]
    ], 200);
}

}