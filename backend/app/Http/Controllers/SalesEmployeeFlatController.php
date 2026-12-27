<?php
namespace App\Http\Controllers;

use App\Models\SalesEmployeeFlat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
class SalesEmployeeFlatController extends Controller
{
    public function index00V()
    {
        $data = DB::table('sales_employees_flat')
            ->where('status', 'approved')
            ->select([
                'id',
                'employeeId',
                'employeeName',
                'phone_number',
                'companyName',
                'sectorName',
                'departmentName',
                'designationName',
                'status',
                'sGross',
                'jDate',
                'tLeave',
            ])
            ->get();

        return response()->json([
            'data' => $data
        ]);
    }

//     public function index(Request $request)  // withOut true/false logic
// {
//     $query = DB::table('sales_employees_flat as sef')
//         ->leftJoin('account_ledger_name as aln', function ($join) {
//             $join->on('aln.partyId', '=', 'sef.employeeId')
//                  ->where('aln.partyType', '=', 'E')
//                  ->whereNull('aln.deleted_at');
//         })
//         ->select([
//             'sef.id',
//             'sef.employeeId',
//             'sef.employeeName',
//             'sef.phone_number',
//             'sef.companyName',
//             'sef.sectorName',
//             'sef.departmentName',
//             'sef.designationName',
//             'sef.status',
//             'sef.sGross',
//             'sef.jDate',
//             'sef.tLeave',
//             DB::raw('COALESCE(aln.current_balance, 0) as current_balance'),
//             DB::raw('aln.id as ledger_id'),
//             DB::raw('aln.name as ledger_name'),
//         ]);

//     if ($request->filled('employeeId')) {
//         $query->where('sef.employeeId', $request->employeeId);
//     }

//     $data = $query->orderBy('sef.employeeName')->get();

//     return response()->json([
//         'success' => true,
//         'data' => $data
//     ]);
// }


//

public function index(Request $request)
{
    $query = DB::table('sales_employees_flat as sef')
        ->leftJoin('account_ledger_name as aln', function ($join) {
            $join->on('aln.partyId', '=', 'sef.employeeId')
                 ->where('aln.partyType', '=', 'E')
                 ->whereNull('aln.deleted_at');
        })
        ->select([
            'sef.id',
            'sef.employeeId',
            'sef.employeeName',
            'sef.phone_number',
            'sef.companyName',
            'sef.sectorName',
            'sef.departmentName',
            'sef.designationName',
            'sef.status',
            'sef.sGross',
            'sef.jDate',
            'sef.tLeave',
            DB::raw('COALESCE(aln.current_balance, 0) as current_balance'),
            DB::raw('aln.id as ledger_id'),
            DB::raw('aln.name as ledger_name'),
            DB::raw('CASE WHEN aln.id IS NOT NULL THEN true ELSE false END as has_ledger'),
        ])
        ->whereRaw('LOWER("sef"."status") = ?', ['approved']);

    if ($request->filled('employeeId')) {
        $query->where('sef.employeeId', $request->employeeId);
    }

    $data = $query->orderBy('sef.employeeName')->get();

    return response()->json([
        'success' => true,
        'data' => $data
    ]);
}





 //only single department wise
//     public function index()
// {
//     $user = Auth::user();

//     $query = DB::table('sales_employees_flat')
//         ->select([
//             'id',
//             'employeeId',
//             'employeeName',
//             'phone_number',
//             'companyName',
//             'sectorName',
//             'departmentName',
//             'designationName',
//             'status',
//             'sGross',
//             'jDate',
//             'tLeave',
//         ]);

//     // Super Admin all data
//     if ($user->isSuperAdmin) {
//         $data = $query->get();
//     } else {
//         $empInfo = DB::table('sales_employees_flat')
//             ->where('employeeId', $user->employeeId)
//             ->first();

//         if ($empInfo && $empInfo->departmentName) {
//             $query->where('departmentName', $empInfo->departmentName);
//         } else {
//             $query->whereRaw('1=0');
//         }

//         $data = $query->get();
//     }

//     return response()->json([
//         'data' => $data
//     ]);
// }

// GET /api/accounts/sync-driver-helper-ledgers
// GET /api/accounts/sync-driver-helper-ledgers?employee_id=382
// GET /api/accounts/sync-driver-helper-ledgers?sector_name=Transport Unit
// GET /api/accounts/sync-driver-helper-ledgers?company_id=3

public function withoutProductionFarm()
    {
        $data = DB::table('sales_employees_flat')
            ->select([
                'id',
                'employeeId',
                'employeeName',
                'phone_number',
                'companyName',
                'sectorName',
                'departmentName',
                'designationName',
                'status',
                'sGross',
                'jDate',
                'tLeave',
            ])
            ->where('departmentName', '!=', 'Production Farm')
            //->whereRaw('LOWER("status") = ?', ['approved'])
            ->whereRaw(
                'LOWER(TRIM(CAST("status" AS TEXT))) = ?',
                ['approved']
            )
            ->orderByRaw("
            CASE
                WHEN \"sales_employees_flat\".\"departmentName\" = 'Sales & Marketing' THEN 1
                WHEN \"sales_employees_flat\".\"departmentName\" = 'Accounts Department' THEN 2
                WHEN \"sales_employees_flat\".\"departmentName\" = 'IT Department' THEN 3
                ELSE 4
            END
        ")
            ->get();

        return response()->json([
            'data' => $data
        ]);
    }
    public function store(Request $request)
    {
        $validated = $request->validate([
            'employeeName' => 'required|string',
            'phone_number' => 'string',
            'companyName' => 'required|string',
            'sectorName' => 'nullable|string',
            'departmentName' => 'nullable|string',
            'designationName' => 'nullable|string',
            'status' => 'required|in:approved,pending,rejected',
            'sGross' => 'nullable|numeric',
            'jDate' => 'nullable|date',
            'tLeave' => 'nullable|integer',
        ]);

        $record = SalesEmployeeFlat::create($validated);

        return response()->json([
            'message' => 'Sales employee record created successfully',
            'data' => $record
        ], 201);
    }

/**
     * এসব ID তোমার master data অনুযায়ী একবার ঠিক করে দিবে
     */
    private int $defaultCompanyId = 3;     // change if needed
    private int $defaultClassId   = 1;     // Asset
    private int $defaultGroupId   = 2;     // Current Asset
    private int $defaultSubGroupId = 59;   // Employee Suspense / Advance
    private string $defaultPartyType = 'E'; // Employee
    public function syncDriverHelperLedgers(Request $request)
    {
        $request->validate([
            'employee_id' => 'nullable|integer',
            'company_id'  => 'nullable|integer',
            'sector_name' => 'nullable|string|max:255',
        ]);

        $companyId  = $request->integer('company_id') ?: $this->defaultCompanyId;
        $classId    = $this->defaultClassId;
        $groupId    = $this->defaultGroupId;
        $subGroupId = $this->defaultSubGroupId;
        $partyType  = $this->defaultPartyType;

        // $allowedDesignations = [
        //     'driver',
        //     'sr. driver',
        //     'sr driver',
        //     'sr.driver',
        //     'helper',
        //     'sr.helper',
        //     'sr. helper',
        //     'sr helper',
        // ];

        $employeesQuery = DB::table('sales_employees_flat')
            ->select(
                'employeeId',
                'employeeName',
                'companyName',
                'sectorName',
                'departmentName',
                'designationName',
                'status'
            )
            ->whereRaw('LOWER(TRIM(status)) = ?', ['approved']);
            // ->whereIn(
            //     DB::raw('LOWER(TRIM("designationName"))'),
            //     $allowedDesignations
            // );

        if ($request->filled('employee_id')) {
            $employeesQuery->where('employeeId', $request->employee_id);
        }

        if ($request->filled('sector_name')) {
            $employeesQuery->where('sectorName', $request->sector_name);
        }

        $employees = $employeesQuery
            ->orderBy('employeeId')
            ->get();

        if ($employees->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No approved Driver/Helper employee found.',
                'data' => [],
            ], 404);
        }

        $created = [];
        $updated = [];
        $skipped = [];

        DB::beginTransaction();

        try {
            foreach ($employees as $emp) {
                $normalizedDesignation = $this->normalizeDesignation($emp->designationName);

                $prefix = str_contains($normalizedDesignation, 'helper') ? 'HLP' : 'DRV';

                $ledgerName = 'Suspense - ' . trim($emp->employeeName);
                $ledgerCode = $prefix . str_pad((string) $emp->employeeId, 6, '0', STR_PAD_LEFT);

                $existing = DB::table('account_ledger_name')
                    ->where('partyType', $partyType)
                    ->where('partyId', $emp->employeeId)
                    ->where('subGroupId', $subGroupId)
                    ->whereNull('deleted_at')
                    ->first();

                if ($existing) {
                    DB::table('account_ledger_name')
                        ->where('id', $existing->id)
                        ->update([
                            'name'        => $ledgerName,
                            'code'        => $ledgerCode,
                            'groupId'     => $groupId,
                            'subGroupId'  => $subGroupId,
                            'description' => 'Employee Suspense Account',
                            'company_id'  => $companyId,
                            'classId'     => $classId,
                            'nature'      => 'Debit',
                            'is_active'   => true,
                            'is_posting_allowed' => true,
                            'partyId'     => $emp->employeeId,
                            'partyType'   => $partyType,
                            'updated_at'  => now(),
                        ]);

                    $updated[] = [
                        'ledger_id'       => $existing->id,
                        'employeeId'      => $emp->employeeId,
                        'employeeName'    => $emp->employeeName,
                        'designationName' => $emp->designationName,
                        'ledgerName'      => $ledgerName,
                        'ledgerCode'      => $ledgerCode,
                    ];

                    continue;
                }

                $newId = DB::table('account_ledger_name')->insertGetId([
                    'name'                   => $ledgerName,
                    'code'                   => $ledgerCode,
                    'groupId'                => $groupId,
                    'subGroupId'             => $subGroupId,
                    'description'            => 'Employee Suspense Account',
                    'deleted_at'             => null,
                    'created_at'             => now(),
                    'updated_at'             => now(),
                    'company_id'             => $companyId,
                    'classId'                => $classId,
                    'nature'                 => 'Debit',
                    'opening_balance'        => 0,
                    'current_balance'        => 0,
                    'is_active'              => true,
                    'is_posting_allowed'     => true,
                    'partyId'                => $emp->employeeId,
                    'partyType'              => $partyType,
                    'chicksCurrentBalance'   => 0,
                    'othersPCurrentBalance'  => 0,
                ]);

                $created[] = [
                    'ledger_id'       => $newId,
                    'employeeId'      => $emp->employeeId,
                    'employeeName'    => $emp->employeeName,
                    'designationName' => $emp->designationName,
                    'ledgerName'      => $ledgerName,
                    'ledgerCode'      => $ledgerCode,
                ];
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Driver/Helper employee suspense ledgers synced successfully.',
                'summary' => [
                    'found'   => $employees->count(),
                    'created' => count($created),
                    'updated' => count($updated),
                    'skipped' => count($skipped),
                ],
                'created_rows' => $created,
                'updated_rows' => $updated,
                'skipped_rows' => $skipped,
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Ledger sync failed.', 500);
        }
    }

    private function normalizeDesignation(?string $designation): string
    {
        return strtolower(trim((string) $designation));
    }

}