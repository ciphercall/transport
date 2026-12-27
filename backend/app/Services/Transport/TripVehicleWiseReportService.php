<?php

namespace App\Services\Transport;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TripVehicleWiseReportService
{
    public function report(array $filters): array
    {
        $vehicles = $this->getVehicles($filters);

        $vehicleIds = $vehicles
            ->pluck('id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        if (empty($vehicleIds)) {
            return $this->emptyResponse();
        }

        /*
         |--------------------------------------------------------------------------
         | Main source of truth = delivered trips
         |--------------------------------------------------------------------------
         | Report calculation only those trips which are delivered and match filters.
         */
        $tripRows = $this->getTripRows($filters, $vehicleIds);

        $tripIds = $tripRows
            ->pluck('id')
            ->filter()
            ->unique()
            ->values()
            ->all();

        if (empty($tripIds)) {
            return $this->emptyResponse();
        }

        /*
         |--------------------------------------------------------------------------
         | Only keep vehicles which have delivered trips in filtered result
         |--------------------------------------------------------------------------
         */
        $validVehicleIds = $tripRows
            ->pluck('vehicleId')
            ->filter()
            ->unique()
            ->values()
            ->all();

        // vehicle wise all trip status count
        $tripStatusByVehicle = $this->getVehicleTripStatusCounts($filters, $validVehicleIds)
        ->keyBy('vehicleId');

        $vehicles = $vehicles
            ->whereIn('id', $validVehicleIds)
            ->values();

        // vehicle wise latest active KMPL data
        $kmplByVehicle = $this->getLatestActiveKmplRows($validVehicleIds)
        ->keyBy('vehicleId');

        /*
         |--------------------------------------------------------------------------
         | Related rows by valid trip ids
         |--------------------------------------------------------------------------
         | Date/trip/common filters already applied in getTripRows().
         | So child rows should be collected by tripIds to avoid mismatch.
         */
        $insideFuelRows   = $this->getInsideFuelRows($tripIds);
        $outsideFuelRows  = $this->getOutsideFuelRows($tripIds);
        $customerBillRows = $this->getCustomerBillRows($tripIds);
        $supplierBillRows = $this->getSupplierBillRows($tripIds);
        $tripIncomeRows   = $this->getTripIncomeRows($tripIds);
        $tripExpenseRows  = $this->getTripExpenseRows($tripIds);
        $mainIssueCosts = $this->getVehicleMainIssueCosts($vehicles);

        $data = $vehicles->map(function ($vehicle) use (
            $tripRows,
            $insideFuelRows,
            $outsideFuelRows,
            $customerBillRows,
            $supplierBillRows,
            $tripIncomeRows,
            $tripExpenseRows,
            $kmplByVehicle,
            $tripStatusByVehicle,
            $mainIssueCosts
        ) {
            $vehicleId = (int) $vehicle['id'];

            // Get SCM issue cost for this vehicle
            $mainIssueCost = $mainIssueCosts->get($vehicleId);

            $kmplInfo = $kmplByVehicle->has($vehicleId)
            ? [$kmplByVehicle->get($vehicleId)]
            : [];

            // direct vehicle status count
            $statusCounts = $tripStatusByVehicle->get($vehicleId, $this->emptyVehicleStatusCounts());

            $vehicleTrips = $tripRows
                ->where('vehicleId', $vehicleId)
                ->values();

            $tripDetails = $vehicleTrips->map(function ($trip) use (
                $insideFuelRows,
                $outsideFuelRows,
                $customerBillRows,
                $supplierBillRows,
                $tripIncomeRows,
                $tripExpenseRows
            ) {
                return $this->buildTripFinancialRow(
                    $trip,
                    $insideFuelRows,
                    $outsideFuelRows,
                    $customerBillRows,
                    $supplierBillRows,
                    $tripIncomeRows,
                    $tripExpenseRows
                );
            })->values();

            /*
             |--------------------------------------------------------------------------
             | Vehicle level totals from trip level financials
             |--------------------------------------------------------------------------
             */
            $customerBillIncome = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.income.customerBillIncome'))
        );

        $otherIncome = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.income.otherTripIncome'))
        );

        $totalIncome = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.income.totalIncome'))
        );

        $supplierBillExpense = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.expense.supplierBillExpense'))
        );

        $tripExpense = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.expense.tripExpense'))
        );

        $insideFuelQty = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.fuel.insideFuelQty'))
        );

        $insideFuelCost = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.fuel.insideFuelCost'))
        );

        $outsideFuelQty = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.fuel.outsideFuelQty'))
        );

        $outsideFuelCost = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.fuel.outsideFuelCost'))
        );

        $totalFuelQty = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.fuel.totalFuelQty'))
        );

        $totalFuelCost = $tripDetails->sum(fn ($trip) =>
            $this->toFloat(data_get($trip, 'financials.fuel.totalFuelCost'))
        );

        // $totalExpense = $tripDetails->sum(fn ($trip) =>
        //     $this->toFloat(data_get($trip, 'financials.expense.totalExpense'))
        // );

        // $profitLoss = $tripDetails->sum(fn ($trip) =>
        //     $this->toFloat(data_get($trip, 'financials.profitLoss'))
        // );

        $totalExpense = $tripDetails->sum(fn ($trip) =>
          $this->toFloat(data_get($trip, 'financials.expense.totalExpense'))
       );

        // Add SCM Main Issue Cost
        $totalExpense += $this->toFloat($mainIssueCost ?? 0);

        // Calculate vehicle wise profit/loss
        $profitLoss = $totalIncome - $totalExpense;

        $totalOdometer = $this->totalOdometer($tripDetails);

            return array_merge($vehicle, $statusCounts,[
                'kmplInfo' => $kmplInfo,
                  // vehicle wise total odometer
                'totalOdometer' => $totalOdometer,

                'operation' => [
                    'totalTrip' => $tripDetails->count(),

                    'income' => [
                        'customerBillIncome' => round($customerBillIncome, 2),
                        'otherTripIncome'    => round($otherIncome, 2),
                        'totalIncome'        => round($totalIncome, 2),
                    ],

                    'expense' => [
                        'supplierBillExpense' => round($supplierBillExpense, 2),
                        'tripExpense'         => round($tripExpense, 2),
                        'insideFuelCost'      => round($insideFuelCost, 2),
                        'outsideFuelCost'     => round($outsideFuelCost, 2),
                        'totalFuelCost'       => round($totalFuelCost, 2),
                        'mainIssueCost'       => $mainIssueCost,
                        'totalExpense'        => round($totalExpense, 2),
                    ],

                    'fuel' => [
                        'insideFuelQty'   => round($insideFuelQty, 2),
                        'insideFuelCost'  => round($insideFuelCost, 2),
                        'outsideFuelQty'  => round($outsideFuelQty, 2),
                        'outsideFuelCost' => round($outsideFuelCost, 2),
                        'totalFuelQty'    => round($totalFuelQty, 2),
                        'totalFuelCost'   => round($totalFuelCost, 2),
                    ],

                    'profitLoss' => round($profitLoss, 2),
                ],

                /*
                 |--------------------------------------------------------------------------
                 | No duplicate vehicle level child arrays
                 |--------------------------------------------------------------------------
                 | All child data now exists under each trip.
                 */
                'details' => [
                    'trips' => $tripDetails,
                ],
            ]);
        })->values();

        return [
            'success' => true,
            'message' => 'Vehicle wise operation report loaded successfully.',
            'summary' => $this->summary($data),
            'data' => $data,
            'meta' => [
                'total' => $data->count(),
                'pagination' => false,
            ],
        ];
    }

    private function buildTripFinancialRow(
        array $trip,
        Collection $insideFuelRows,
        Collection $outsideFuelRows,
        Collection $customerBillRows,
        Collection $supplierBillRows,
        Collection $tripIncomeRows,
        Collection $tripExpenseRows
    ): array {
        $tripId = (int) $trip['id'];

        $insideFuel = $insideFuelRows
            ->where('tripId', $tripId)
            ->values();

        $outsideFuel = $outsideFuelRows
            ->where('tripId', $tripId)
            ->values();

        $customerBills = $customerBillRows
            ->where('tripId', $tripId)
            ->values();

        $supplierBills = $supplierBillRows
            ->where('tripId', $tripId)
            ->values();

        $tripIncomes = $tripIncomeRows
            ->where('tripId', $tripId)
            ->values();

        $tripExpenses = $tripExpenseRows
            ->where('tripId', $tripId)
            ->values();

        $customerBillIncome = $customerBills->sum('amount');
        $otherTripIncome    = $tripIncomes->sum('amount');
        $totalIncome        = $customerBillIncome + $otherTripIncome;

        $supplierBillExpense = $supplierBills->sum('amount');
        $tripExpense         = $tripExpenses->sum('amount');

        $insideFuelQty   = $insideFuel->sum('quantity');
        $insideFuelCost  = $insideFuel->sum('totalCost');

        $outsideFuelQty  = $outsideFuel->sum('quantity');
        $outsideFuelCost = $outsideFuel->sum('totalCost');

        $totalFuelQty  = $insideFuelQty + $outsideFuelQty;
        $totalFuelCost = $insideFuelCost + $outsideFuelCost;

        $totalExpense = $supplierBillExpense + $tripExpense + $totalFuelCost;
        $profitLoss   = $totalIncome - $totalExpense;

        return array_merge($trip, [
            'financials' => [
                'income' => [
                    'customerBillIncome' => round($customerBillIncome, 2),
                    'otherTripIncome'    => round($otherTripIncome, 2),
                    'totalIncome'        => round($totalIncome, 2),
                ],

                'expense' => [
                    'supplierBillExpense' => round($supplierBillExpense, 2),
                    'tripExpense'         => round($tripExpense, 2),
                    'fuelCost'            => round($totalFuelCost, 2),
                    'totalExpense'        => round($totalExpense, 2),
                ],

                'fuel' => [
                    'insideFuelQty'   => round($insideFuelQty, 2),
                    'insideFuelCost'  => round($insideFuelCost, 2),

                    'outsideFuelQty'  => round($outsideFuelQty, 2),
                    'outsideFuelCost' => round($outsideFuelCost, 2),

                    'totalFuelQty'    => round($totalFuelQty, 2),
                    'totalFuelCost'   => round($totalFuelCost, 2),
                ],

                'profitLoss' => round($profitLoss, 2),
            ],

            'customerBills' => $customerBills,
            'supplierBills' => $supplierBills,
            'tripIncomes'   => $tripIncomes,
            'tripExpenses'  => $tripExpenses,
            'insideFuel'    => $insideFuel,
            'outsideFuel'   => $outsideFuel,
        ]);
    }

    private function getVehicles(array $filters): Collection
    {
        $query = DB::table('view_t_vehicles as v')
            ->select('v.*')
            ->whereRaw("LOWER(COALESCE(v.status, '')) = ?", ['active']);

        $this->whereIds($query, 'v.id', $filters['vehicleIds'] ?? null);
        $this->whereIds($query, 'v."companyId"', $filters['companyIds'] ?? null);
        $this->whereIds($query, 'v."vehicleTypeId"', $filters['vehicleTypeIds'] ?? null);

        $ownerships = $this->normalizeStrings($filters['ownership'] ?? null);
        if (!empty($ownerships)) {
            $query->whereIn(DB::raw("LOWER(COALESCE(v.ownership::text, ''))"), $ownerships);
        }

        $fuelTypes = $this->normalizeStrings($filters['fuelType'] ?? null);
        if (!empty($fuelTypes)) {
            $fuelExpr = 'LOWER(COALESCE(v."fuelType"::text, \'\'))';

            $query->where(function ($q) use ($fuelTypes, $fuelExpr) {
                foreach ($fuelTypes as $fuelType) {
                    $q->orWhereRaw($fuelExpr . ' = ?', [$fuelType])
                        ->orWhereRaw($fuelExpr . ' LIKE ?', ['%"' . $fuelType . '"%'])
                        ->orWhereRaw($fuelExpr . ' LIKE ?', ['%' . $fuelType . '%']);
                }
            });
        }

        $bodyTypes = $this->normalizeStrings($filters['bodyType'] ?? null);
        if (!empty($bodyTypes)) {
            $query->whereIn(DB::raw('LOWER(COALESCE(v."bodyType"::text, \'\'))'), $bodyTypes);
        }

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . strtolower($search) . '%';

            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(COALESCE(v."tVehicleNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."numberPlate", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."regNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."chassisNumber", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."engineNo", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."companyName", \'\')) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(v."vehicleTypeName", \'\')) LIKE ?', [$like]);
            });
        }

        /*
         |--------------------------------------------------------------------------
         | Only vehicles which have delivered trips
         |--------------------------------------------------------------------------
         */
        $query->whereExists(function ($sub) use ($filters) {
            $sub->selectRaw('1')
                ->from('t_trips as t')
                ->whereRaw('t."vehicleId" = v.id')
                ->whereNull('t.deleted_at')
                // ->whereRaw("LOWER(COALESCE(t.status, '')) = ?", ['delivered']);
                ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('delivered', 'settled')");

            $this->applyTripDateFilters($sub, 't."startDateTime"', $filters);
            $this->applyTripCommonFilters($sub, $filters);
        });

        $rows = $query
            ->orderByRaw('v."tVehicleNo" ASC NULLS LAST')
            ->get();

        return $rows->groupBy('id')->map(function ($group) {
            $first = $group->first();

            return [
                'id' => (int) ($first->id ?? 0),
                'tVehicleNo' => $first->tVehicleNo ?? null,

                'companyId' => $first->companyId ?? null,
                'companyName' => $first->companyName ?? null,

                'vehicleTypeId' => $first->vehicleTypeId ?? null,
                'vehicleTypeName' => $first->vehicleTypeName ?? null,

                'regNo' => $first->regNo ?? null,
                'numberPlate' => $first->numberPlate ?? null,
                'chassisNumber' => $first->chassisNumber ?? null,
                'engineNo' => $first->engineNo ?? null,

                'ownership' => $first->ownership ?? null,
                'fuelType' => $first->fuelType ?? null,

                'fuelTankCapacity' => $this->toFloat($first->fuelTankCapacity ?? 0),
                'currentOdometer' => $this->toFloat($first->currentOdometer ?? 0),

                'capacity' => $this->toFloat($first->capacity ?? 0),
                'capacityUnit' => $first->capacityUnit ?? null,

                'status' => $first->status ?? null,
            ];
        })->values();
    }

    private function getTripRows(array $filters, array $vehicleIds): Collection
    {
        if (!Schema::hasTable('t_trips')) {
            return collect();
        }

        $query = DB::table('t_trips as t')
            ->leftJoin('companies as c', function ($join) {
                $join->on('c.id', '=', DB::raw('t."companyId"'));
            })

            // Driver join
            ->leftJoin('sales_employees_flat as d_id', function ($join) {
                $join->on('d_id.id', '=', DB::raw('t."driverId"'));
            })
            ->leftJoin('sales_employees_flat as d_eid', function ($join) {
                $join->on(DB::raw('d_eid."employeeId"'), '=', DB::raw('t."driverId"'));
            })

            // Helper join
            ->leftJoin('sales_employees_flat as h_id', function ($join) {
                $join->on('h_id.id', '=', DB::raw('t."helperId"'));
            })
            ->leftJoin('sales_employees_flat as h_eid', function ($join) {
                $join->on(DB::raw('h_eid."employeeId"'), '=', DB::raw('t."helperId"'));
            })

            // Supplier join
            ->leftJoin('dealers as sup', function ($join) {
                $join->on('sup.id', '=', DB::raw('t."supplierId"'));
            })

            ->whereNull('t.deleted_at')
            ->whereIn(DB::raw('t."vehicleId"'), $vehicleIds)
            // ->whereRaw("LOWER(COALESCE(t.status, '')) = ?", ['delivered']);
            ->whereRaw("LOWER(COALESCE(t.status, '')) IN ('delivered', 'settled')");

        $this->applyTripDateFilters($query, 't."startDateTime"', $filters);
        $this->applyTripCommonFilters($query, $filters);

        return $query
            ->selectRaw('t.id as "id"')
            ->selectRaw('CONCAT(\'TP-\', LPAD(t.id::text, 4, \'0\')) as "tripCode"')
            ->selectRaw('t."vehicleId" as "vehicleId"')
            ->selectRaw('t."companyId" as "companyId"')
            ->selectRaw('c."nameEn" as "companyName"')
            ->selectRaw('t."tripType" as "tripType"')
            ->selectRaw('t."voucherNumber" as "voucherNumber"')
            ->selectRaw('t."challanNumber" as "challanNumber"')
            ->selectRaw('t."tripTitle" as "tripTitle"')
            ->selectRaw('t."orderNo" as "orderNo"')
            ->selectRaw('t."startDateTime" as "startDateTime"')
            ->selectRaw('t."unloadDateTime" as "unloadDateTime"')
            ->selectRaw('t."odometerStart" as "odometerStart"')
            ->selectRaw('t."odometerEnd" as "odometerEnd"')
            ->selectRaw('t."vehicleArrangement" as "vehicleArrangement"')

            ->selectRaw('t."driverId" as "driverId"')
            ->selectRaw('COALESCE(d_id."employeeName", d_eid."employeeName") as "driverName"')

            ->selectRaw('t."helperId" as "helperId"')
            ->selectRaw('COALESCE(h_id."employeeName", h_eid."employeeName") as "helperName"')

            ->selectRaw('t."customerId" as "customerId"')
            ->selectRaw('t."customerName" as "customerName"')

            ->selectRaw('t."supplierId" as "supplierId"')
            ->selectRaw('sup."tradeName" as "supplierName"')

            ->selectRaw('t.goods as "goods"')
            ->selectRaw('t.qty as "qty"')
            ->selectRaw('t.status as "status"')
            ->orderByRaw('t."startDateTime" ASC NULLS LAST')
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'tripCode' => $row->tripCode,

                'vehicleId' => (int) $row->vehicleId,
                'companyId' => $row->companyId,
                'companyName' => $row->companyName,

                'tripType' => $row->tripType,
                'voucherNumber' => $row->voucherNumber,
                'challanNumber' => $row->challanNumber,
                'tripTitle' => $row->tripTitle,
                'orderNo' => $row->orderNo,

                'startDateTime' => $row->startDateTime,
                'unloadDateTime' => $row->unloadDateTime,

                'odometerStart' => $this->toFloat($row->odometerStart),
                'odometerEnd' => $this->toFloat($row->odometerEnd),
                // 'tripOdometer' => $this->tripOdometer($row->odometerStart, $row->odometerEnd),

                'vehicleArrangement' => $row->vehicleArrangement,

                'driverId' => $row->driverId,
                'driverName' => $row->driverName,

                'helperId' => $row->helperId,
                'helperName' => $row->helperName,

                'customerId' => $row->customerId,
                'customerName' => $row->customerName,

                'supplierId' => $row->supplierId,
                'supplierName' => $row->supplierName,

                'goods' => $row->goods,
                'qty' => $this->toFloat($row->qty),

                'status' => $row->status,
            ]);
    }

    private function getLatestActiveKmplRows(array $vehicleIds): Collection
{
    if (
        empty($vehicleIds) ||
        !Schema::hasTable('t_vehicle_kmpl_sets')
    ) {
        return collect();
    }

    $sets = DB::table('t_vehicle_kmpl_sets as ks')
        ->leftJoin('t_vehicles as v', 'v.id', '=', 'ks.vehicle_id')
        ->whereIn('ks.vehicle_id', $vehicleIds)
        ->whereRaw("LOWER(COALESCE(ks.status, '')) = ?", ['active'])
        ->selectRaw('ks.id as "id"')
        ->selectRaw('ks.vehicle_id as "vehicleId"')
        ->selectRaw('ks.company_id as "companyId"')
        ->selectRaw('ks.record_date as "recordDate"')
        ->selectRaw('ks.employee_id as "employeeId"')
        ->selectRaw('ks.remarks as "remarks"')
        ->selectRaw('ks.status as "status"')
        ->selectRaw('v."tVehicleNo" as "vehicleNo"')
        ->orderByDesc('ks.record_date')
        ->orderByDesc('ks.id')
        ->get()
        ->groupBy('vehicleId')
        ->map(fn ($items) => $items->first())
        ->values();

    if ($sets->isEmpty()) {
        return collect();
    }

    $setIds = $sets
        ->pluck('id')
        ->filter()
        ->unique()
        ->values()
        ->all();

    $detailsBySet = collect();

    if (!empty($setIds) && Schema::hasTable('t_vehicle_kmpl_details')) {
        $detailsBySet = DB::table('t_vehicle_kmpl_details as kd')
            ->whereIn('kd.kmpl_set_id', $setIds)
            ->selectRaw('kd.id as "id"')
            ->selectRaw('kd.kmpl_set_id as "kmplSetId"')
            ->selectRaw('kd.fuel_type as "fuelType"')
            ->selectRaw('kd.standard_kmpl as "standardKmpl"')
            ->selectRaw('kd.is_active as "isActive"')
            ->orderBy('kd.id')
            ->get()
            ->groupBy('kmplSetId');
    }

    return $sets->map(function ($set) use ($detailsBySet) {
        $details = $detailsBySet->get($set->id, collect());

        return [
            'id' => (int) $set->id,
            'vehicleId' => (int) $set->vehicleId,
            'vehicleNo' => $set->vehicleNo,
            'companyId' => $set->companyId,
            'record_date' => $set->recordDate,
            'employeeId' => $set->employeeId,
            'remarks' => $set->remarks,
            'status' => $set->status,

            'fuelInfo' => $details->map(function ($detail) {
                return [
                    'id' => (int) $detail->id,
                    'fuel_type' => $detail->fuelType,
                    'standard_kmpl' => $this->toFloat($detail->standardKmpl),
                    'is_active' => (bool) $detail->isActive,
                ];
            })->values(),
        ];
    })->values();
}

    private function getCustomerBillRows(array $tripIds): Collection
    {
        if (empty($tripIds) || !Schema::hasTable('trip_customer_bills')) {
            return collect();
        }

        return DB::table('trip_customer_bills as cb')
            ->leftJoin('t_trips as t', 't.id', '=', 'cb.trip_id')
            ->whereIn('cb.trip_id', $tripIds)
            ->whereRaw("LOWER(COALESCE(cb.status, '')) = ?", ['approved'])
            ->selectRaw("'customer_bill' as \"sourceType\"")
            ->selectRaw('cb.id as "id"')
            ->selectRaw('cb.trip_id as "tripId"')
            ->selectRaw('t."vehicleId" as "vehicleId"')
            ->selectRaw('cb.customer_id as "customerId"')
            ->selectRaw('cb.date as "date"')
            ->selectRaw('cb.voucher_number as "voucherNo"')
            ->selectRaw('cb.amount as "amount"')
            ->selectRaw('cb.note as "note"')
            ->selectRaw('cb.status as "status"')
            ->orderBy('cb.date')
            ->get()
            ->map(fn ($row) => [
                'sourceType' => $row->sourceType,
                'id' => (int) $row->id,
                'tripId' => (int) $row->tripId,
                'vehicleId' => (int) $row->vehicleId,
                'customerId' => $row->customerId,
                'date' => $row->date,
                'voucherNo' => $row->voucherNo,
                'amount' => $this->toFloat($row->amount),
                'note' => $row->note,
                'status' => $row->status,
            ]);
    }

    private function getSupplierBillRows(array $tripIds): Collection
    {
        if (empty($tripIds) || !Schema::hasTable('trip_supplier_bills')) {
            return collect();
        }

        return DB::table('trip_supplier_bills as sb')
            ->leftJoin('t_trips as t', 't.id', '=', 'sb.trip_id')
            ->whereIn('sb.trip_id', $tripIds)
            ->whereRaw("LOWER(COALESCE(sb.status, '')) = ?", ['approved'])
            ->selectRaw("'supplier_bill' as \"sourceType\"")
            ->selectRaw('sb.id as "id"')
            ->selectRaw('sb.trip_id as "tripId"')
            ->selectRaw('t."vehicleId" as "vehicleId"')
            ->selectRaw('sb."supplierId" as "supplierId"')
            ->selectRaw('sb.date as "date"')
            ->selectRaw('sb.voucher_number as "voucherNo"')
            ->selectRaw('sb.amount as "amount"')
            ->selectRaw('sb.note as "note"')
            ->selectRaw('sb.status as "status"')
            ->orderBy('sb.date')
            ->get()
            ->map(fn ($row) => [
                'sourceType' => $row->sourceType,
                'id' => (int) $row->id,
                'tripId' => (int) $row->tripId,
                'vehicleId' => (int) $row->vehicleId,
                'supplierId' => $row->supplierId,
                'date' => $row->date,
                'voucherNo' => $row->voucherNo,
                'amount' => $this->toFloat($row->amount),
                'note' => $row->note,
                'status' => $row->status,
            ]);
    }

    private function getTripExpenseRows(array $tripIds): Collection
    {
        if (empty($tripIds) || !Schema::hasTable('trip_expenses')) {
            return collect();
        }

        $effectiveVehicleExpr = 'CASE
            WHEN e.vehicle_id IS NULL OR e.vehicle_id = 0
            THEN t."vehicleId"
            ELSE e.vehicle_id
        END';

        $query = DB::table('trip_expenses as e')
            ->leftJoin('t_trips as t', 't.id', '=', 'e.trip_id')
            ->whereIn('e.trip_id', $tripIds)
            ->whereRaw("LOWER(COALESCE(e.status, '')) IN ('approved', 'authorized')");

        if (Schema::hasColumn('trip_expenses', 'deleted_at')) {
            $query->whereNull('e.deleted_at');
        }

        return $query
            ->selectRaw("'trip_expense' as \"sourceType\"")
            ->selectRaw('e.id as "id"')
            ->selectRaw('e.trip_id as "tripId"')
            ->selectRaw($effectiveVehicleExpr . ' as "vehicleId"')
            ->selectRaw('e.driver_id as "driverId"')
            ->selectRaw('e.date as "date"')
            ->selectRaw('e.voucher_number as "voucherNo"')
            ->selectRaw('e.amount as "amount"')
            ->selectRaw('e.payment_method as "paymentMethod"')
            ->selectRaw('e.note as "note"')
            ->selectRaw('e.status as "status"')
            ->orderBy('e.date')
            ->get()
            ->map(fn ($row) => [
                'sourceType' => $row->sourceType,
                'id' => (int) $row->id,
                'tripId' => (int) $row->tripId,
                'vehicleId' => (int) $row->vehicleId,
                'driverId' => $row->driverId,
                'date' => $row->date,
                'voucherNo' => $row->voucherNo,
                'amount' => $this->toFloat($row->amount),
                'paymentMethod' => $row->paymentMethod,
                'note' => $row->note,
                'status' => $row->status,
            ]);
    }

    private function getInsideFuelRows(array $tripIds): Collection
    {
        if (empty($tripIds) || !Schema::hasTable('t_fuel_issues')) {
            return collect();
        }

        $query = DB::table('t_fuel_issues as f')
            ->leftJoin('products as p', 'p.id', '=', 'f.product_id')
            ->whereIn('f.trip_id', $tripIds)
            /*
             | inside fuel আপনার system-এ valid/approved দুইটাই support রাখলাম.
             | শুধু valid লাগলে নিচের line এ IN থেকে approved remove করবেন.
             */
            ->whereRaw("LOWER(COALESCE(f.status, '')) IN ('valid', 'approved')");

        return $query
            ->selectRaw("'inside_fuel' as \"sourceType\"")
            ->selectRaw('f.id as "id"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.issue_date as "date"')
            ->selectRaw('f.issue_voucher as "voucherNo"')
            ->selectRaw('f.product_id as "productId"')
            ->selectRaw('COALESCE(p."productName", CONCAT(\'Product ID: \', f.product_id::text)) as "productName"')
            ->selectRaw('f.quantity as "quantity"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.total_cost as "totalCost"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.remarks as "note"')
            ->selectRaw('f.status as "status"')
            ->orderBy('f.issue_date')
            ->get()
            ->map(fn ($row) => [
                'sourceType' => $row->sourceType,
                'id' => (int) $row->id,
                'tripId' => (int) $row->tripId,
                'vehicleId' => (int) $row->vehicleId,
                'driverId' => $row->driverId,
                'date' => $row->date,
                'voucherNo' => $row->voucherNo,
                'productId' => $row->productId,
                'productName' => $row->productName,
                'fuelName' => $row->productName,
                'quantity' => $this->toFloat($row->quantity),
                'unitPrice' => $this->toFloat($row->unitPrice),
                'totalCost' => $this->toFloat($row->totalCost),
                'odometer' => $this->toFloat($row->odometer),
                'note' => $row->note,
                'status' => $row->status,
            ]);
    }

    private function getOutsideFuelRows(array $tripIds): Collection
    {
        if (empty($tripIds) || !Schema::hasTable('trip_fuel_details')) {
            return collect();
        }

        $query = DB::table('trip_fuel_details as f')
            ->leftJoin('t_fuels as tf', 'tf.id', '=', 'f.fuel_id')
            ->whereIn('f.trip_id', $tripIds)
            ->whereRaw("LOWER(COALESCE(f.status, '')) = ?", ['approved']);

        if (Schema::hasColumn('trip_fuel_details', 'deleted_at')) {
            $query->whereNull('f.deleted_at');
        }

        return $query
            ->selectRaw("'outside_fuel' as \"sourceType\"")
            ->selectRaw('f.id as "id"')
            ->selectRaw('f.trip_id as "tripId"')
            ->selectRaw('f.vehicle_id as "vehicleId"')
            ->selectRaw('f.driver_id as "driverId"')
            ->selectRaw('f.fuel_date as "date"')
            ->selectRaw('f.voucher_no as "voucherNo"')
            ->selectRaw('f.fuel_id as "fuelId"')
            ->selectRaw('COALESCE(tf.fuel_name, CONCAT(\'Fuel ID: \', f.fuel_id::text)) as "fuelName"')
            ->selectRaw('f.fuel_qty as "quantity"')
            ->selectRaw('f.unit_price as "unitPrice"')
            ->selectRaw('f.total_amount as "totalCost"')
            ->selectRaw('f.odometer as "odometer"')
            ->selectRaw('f.source_type as "sourceTypeName"')
            ->selectRaw('f.payment_source as "paymentSource"')
            ->selectRaw('f.note as "note"')
            ->selectRaw('f.status as "status"')
            ->orderBy('f.fuel_date')
            ->get()
            ->map(fn ($row) => [
                'sourceType' => $row->sourceType,
                'id' => (int) $row->id,
                'tripId' => (int) $row->tripId,
                'vehicleId' => (int) $row->vehicleId,
                'driverId' => $row->driverId,
                'date' => $row->date,
                'voucherNo' => $row->voucherNo,
                'fuelId' => $row->fuelId,
                'fuelName' => $row->fuelName,
                'quantity' => $this->toFloat($row->quantity),
                'unitPrice' => $this->toFloat($row->unitPrice),
                'totalCost' => $this->toFloat($row->totalCost),
                'odometer' => $this->toFloat($row->odometer),
                'sourceTypeName' => $row->sourceTypeName,
                'paymentSource' => $row->paymentSource,
                'note' => $row->note,
                'status' => $row->status,
            ]);
    }

    private function getTripIncomeRows(array $tripIds): Collection
    {
        if (empty($tripIds) || !Schema::hasTable('trip_incomes')) {
            return collect();
        }

        $dateColumn = $this->firstColumn('trip_incomes', [
            'date',
            'income_date',
            'trDate',
            'tr_date',
            'created_at',
        ]);

        $amountColumn = $this->firstColumn('trip_incomes', [
            'amount',
            'total_amount',
            'income_amount',
            'total',
        ]);

        $voucherColumn = $this->firstColumn('trip_incomes', [
            'voucher_number',
            'voucher_no',
            'voucherNo',
            'voucher',
        ]);

        $vehicleColumn = $this->firstColumn('trip_incomes', [
            'vehicle_id',
            'vehicleId',
        ]);

        $statusColumn = $this->firstColumn('trip_incomes', [
            'status',
        ]);

        $noteColumn = $this->firstColumn('trip_incomes', [
            'note',
            'remarks',
        ]);

        if (!$amountColumn) {
            return collect();
        }

        $vehicleExpr = $vehicleColumn
            ? 'COALESCE(i.' . $this->wrap($vehicleColumn) . ', t."vehicleId")'
            : 't."vehicleId"';

        $query = DB::table('trip_incomes as i')
            ->leftJoin('t_trips as t', 't.id', '=', 'i.trip_id')
            ->whereIn('i.trip_id', $tripIds);

        if ($statusColumn) {
            $query->whereRaw('LOWER(COALESCE(i.' . $this->wrap($statusColumn) . ", '')) = ?", ['approved']);
        }

        $voucherSelect = $voucherColumn
            ? 'i.' . $this->wrap($voucherColumn)
            : 'NULL::text';

        $dateSelect = $dateColumn
            ? 'i.' . $this->wrap($dateColumn)
            : 'i.created_at';

        $noteSelect = $noteColumn
            ? 'i.' . $this->wrap($noteColumn)
            : 'NULL::text';

        $statusSelect = $statusColumn
            ? 'i.' . $this->wrap($statusColumn)
            : "'approved'::text";

        return $query
            ->selectRaw("'trip_income' as \"sourceType\"")
            ->selectRaw('i.id as "id"')
            ->selectRaw('i.trip_id as "tripId"')
            ->selectRaw($vehicleExpr . ' as "vehicleId"')
            ->selectRaw($dateSelect . ' as "date"')
            ->selectRaw($voucherSelect . ' as "voucherNo"')
            ->selectRaw('i.' . $this->wrap($amountColumn) . ' as "amount"')
            ->selectRaw($noteSelect . ' as "note"')
            ->selectRaw($statusSelect . ' as "status"')
            ->orderByRaw($dateSelect . ' ASC NULLS LAST')
            ->get()
            ->map(fn ($row) => [
                'sourceType' => $row->sourceType,
                'id' => (int) $row->id,
                'tripId' => (int) $row->tripId,
                'vehicleId' => (int) $row->vehicleId,
                'date' => $row->date,
                'voucherNo' => $row->voucherNo,
                'amount' => $this->toFloat($row->amount),
                'note' => $row->note,
                'status' => $row->status,
            ]);
    }

    private function applyTripDateFilters($query, string $dateColumn, array $filters): void
    {
        $startDate = $filters['startDate'] ?? null;
        $endDate = $filters['endDate'] ?? null;

        if ($startDate && $endDate) {
            $query->whereRaw($dateColumn . '::date BETWEEN ? AND ?', [$startDate, $endDate]);
        } elseif ($startDate) {
            $query->whereRaw($dateColumn . '::date >= ?', [$startDate]);
        } elseif ($endDate) {
            $query->whereRaw($dateColumn . '::date <= ?', [$endDate]);
        }
    }

    private function applyTripCommonFilters($query, array $filters): void
    {
        $this->whereIds($query, 't."companyId"', $filters['companyIds'] ?? null);
        $this->whereIds($query, 't."supplierId"', $filters['vendorIds'] ?? null);
        $this->whereIds($query, 't."customerId"', $filters['customerIds'] ?? null);

        $tripTypes = $this->normalizeStrings($filters['tripType'] ?? null);
        if (!empty($tripTypes)) {
            $query->whereIn(DB::raw('LOWER(t."tripType")'), $tripTypes);
        }

        $vehicleArrangement = trim((string) ($filters['vehicleArrangement'] ?? ''));
        if ($vehicleArrangement !== '' && strtolower($vehicleArrangement) !== 'all') {
            $query->whereRaw('LOWER(COALESCE(t."vehicleArrangement", \'\')) = ?', [
                strtolower($vehicleArrangement),
            ]);
        }
    }

    private function summaryOld(Collection $data): array
    {
        return [
            'totalVehicles' => $data->count(),
            'totalTrips' => $data->sum(fn ($v) => $v['operation']['totalTrip']),

            'totalIncome' => round($data->sum(fn ($v) => $v['operation']['income']['totalIncome']), 2),
            'totalExpense' => round($data->sum(fn ($v) => $v['operation']['expense']['totalExpense']), 2),
            'totalProfitLoss' => round($data->sum(fn ($v) => $v['operation']['profitLoss']), 2),

            'totalInsideFuelQty' => round($data->sum(fn ($v) => $v['operation']['fuel']['insideFuelQty']), 2),
            'totalInsideFuelCost' => round($data->sum(fn ($v) => $v['operation']['fuel']['insideFuelCost']), 2),

            'totalOutsideFuelQty' => round($data->sum(fn ($v) => $v['operation']['fuel']['outsideFuelQty']), 2),
            'totalOutsideFuelCost' => round($data->sum(fn ($v) => $v['operation']['fuel']['outsideFuelCost']), 2),

            'totalFuelQty' => round($data->sum(fn ($v) => $v['operation']['fuel']['totalFuelQty']), 2),
            'totalFuelCost' => round($data->sum(fn ($v) => $v['operation']['fuel']['totalFuelCost']), 2),
        ];
    }

    private function summary(Collection $data): array
{
    return [
        'totalVehicles' => $data->count(),

        'totalTrips' => $data->sum(
            fn ($v) => $v['operation']['totalTrip']
        ),

        'totalIncome' => round($data->sum(
            fn ($v) => $v['operation']['income']['totalIncome']
        ), 2),

        'totalExpense' => round($data->sum(
            fn ($v) => $v['operation']['expense']['totalExpense']
        ), 2),

        'totalProfitLoss' => round($data->sum(
            fn ($v) => $v['operation']['profitLoss']
        ), 2),

        'totalInsideFuelQty' => round($data->sum(
            fn ($v) => $v['operation']['fuel']['insideFuelQty']
        ), 2),

        'totalInsideFuelCost' => round($data->sum(
            fn ($v) => $v['operation']['fuel']['insideFuelCost']
        ), 2),

        'totalOutsideFuelQty' => round($data->sum(
            fn ($v) => $v['operation']['fuel']['outsideFuelQty']
        ), 2),

        'totalOutsideFuelCost' => round($data->sum(
            fn ($v) => $v['operation']['fuel']['outsideFuelCost']
        ), 2),

        'totalFuelQty' => round($data->sum(
            fn ($v) => $v['operation']['fuel']['totalFuelQty']
        ), 2),

        'totalFuelCost' => round($data->sum(
            fn ($v) => $v['operation']['fuel']['totalFuelCost']
        ), 2),

        // Total SCM maintenance cost
        'totalMainIssueCost' => round($data->sum(
            fn ($v) => $v['operation']['expense']['mainIssueCost'] ?? 0
        ), 2),

        // Number of vehicles whose SCM cost could not be loaded
        'mainIssueCostFailedCount' => $data->filter(
            fn ($v) =>
                $v['operation']['expense']['mainIssueCost'] === null
        )->count(),
    ];
}

    private function emptyResponse(): array
    {
        return [
            'success' => true,
            'message' => 'Vehicle wise operation report loaded successfully.',
            'summary' => $this->emptySummary(),
            'data' => [],
            'meta' => [
                'total' => 0,
                'pagination' => false,
            ],
        ];
    }

    private function emptySummary(): array
    {
        return [
            'totalVehicles' => 0,
            'totalTrips' => 0,
            'totalIncome' => 0,
            'totalExpense' => 0,
            'totalProfitLoss' => 0,
            'totalInsideFuelQty' => 0,
            'totalInsideFuelCost' => 0,
            'totalOutsideFuelQty' => 0,
            'totalOutsideFuelCost' => 0,
            'totalFuelQty' => 0,
            'totalFuelCost' => 0,
            'totalMainIssueCost' => 0,
            'mainIssueCostFailedCount' => 0,
        ];
    }

    private function whereIds($query, string $column, mixed $value): void
    {
        $ids = $this->normalizeIds($value);

        if (!empty($ids)) {
            $query->whereIn(DB::raw($column), $ids);
        }
    }

    private function normalizeIds(mixed $value): array
    {
        if ($value === null || $value === '' || strtolower((string) $value) === 'all') {
            return [];
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $value = $decoded;
            } else {
                $value = explode(',', $value);
            }
        }

        if (!is_array($value)) {
            $value = [$value];
        }

        return collect($value)
            ->map(fn ($v) => trim((string) $v))
            ->filter(fn ($v) => $v !== '' && strtolower($v) !== 'all')
            ->map(fn ($v) => (int) $v)
            ->filter(fn ($v) => $v > 0)
            ->unique()
            ->values()
            ->all();
    }

    private function normalizeStrings(mixed $value): array
    {
        if ($value === null || $value === '' || strtolower((string) $value) === 'all') {
            return [];
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $value = $decoded;
            } else {
                $value = explode(',', $value);
            }
        }

        if (!is_array($value)) {
            $value = [$value];
        }

        return collect($value)
            ->map(fn ($v) => strtolower(trim((string) $v)))
            ->filter(fn ($v) => $v !== '' && $v !== 'all')
            ->unique()
            ->values()
            ->all();
    }

    private function toFloat(mixed $value): float
    {
        return is_numeric($value) ? (float) $value : 0;
    }

    private function tripOdometer(mixed $start, mixed $end): float
{
    $start = $this->toFloat($start);
    $end = $this->toFloat($end);

    if ($end <= 0 || $start <= 0 || $end < $start) {
        return 0;
    }

    return round($end - $start, 2);
}

private function totalOdometer(Collection $trips): float
{
    return round(
        $trips
            ->filter(fn ($trip) => !empty($trip['id']))
            ->groupBy('id')
            ->map(function ($tripRows) {
                $first = $tripRows->first();

                return $this->tripOdometer(
                    $first['odometerStart'] ?? 0,
                    $first['odometerEnd'] ?? 0
                );
            })
            ->sum(),
        2
    );
}

    private function firstColumn(string $table, array $columns): ?string
    {
        foreach ($columns as $column) {
            if (Schema::hasColumn($table, $column)) {
                return $column;
            }
        }

        return null;
    }

    private function wrap(string $column): string
    {
        return DB::connection()->getQueryGrammar()->wrap($column);
    }


    private function getVehicleTripStatusCounts(array $filters, array $vehicleIds): Collection
{
    if (empty($vehicleIds) || !Schema::hasTable('t_trips')) {
        return collect();
    }

    $query = DB::table('t_trips as t')
        ->whereNull('t.deleted_at')
        ->whereIn(DB::raw('t."vehicleId"'), $vehicleIds);

    // same report filter apply
    $this->applyTripDateFilters($query, 't."startDateTime"', $filters);
    $this->applyTripCommonFilters($query, $filters);

    $rows = $query
        ->selectRaw('t."vehicleId" as "vehicleId"')
        ->selectRaw("LOWER(COALESCE(t.status, '')) as status")
        ->selectRaw('COUNT(*) as total')
        ->groupByRaw('t."vehicleId"')
        ->groupByRaw("LOWER(COALESCE(t.status, ''))")
        ->get();

    return $rows
        ->groupBy('vehicleId')
        ->map(function ($items, $vehicleId) {
            $counts = $this->emptyVehicleStatusCounts();

            foreach ($items as $item) {
                $status = strtolower((string) $item->status);
                $count = (int) $item->total;

                if (in_array($status, ['intransit', 'in_transit', 'in-transit'], true)) {
                    $status = 'inTransit';
                }

                if (array_key_exists($status, $counts)) {
                    $counts[$status] = $count;
                }
            }

            return array_merge([
                'vehicleId' => (int) $vehicleId,
            ], $counts);
        })
        ->values();
}

    private function emptyVehicleStatusCounts(): array
    {
        return [
            'draft' => 0,
            // 'booked' => 0,
            'inTransit' => 0,
            // 'delivered' => 0,
            // 'settled' => 0,
            // 'cancelled' => 0,
            // 'archived' => 0,
        ];
    }

    //
private function getVehicleMainIssueCosts(Collection $vehicles): Collection
{
    $costs = collect();

    if ($vehicles->isEmpty()) {
        return $costs;
    }

    $url = 'https://scm.ciphercall.dev/api/v2/public/vehicle-issues';

    try {

        $responses = Http::pool(function ($pool) use ($vehicles, $url) {

            return $vehicles->map(function ($vehicle) use ($pool, $url) {

                return $pool
                    ->as((string) $vehicle['id'])
                    ->acceptJson()
                    ->connectTimeout(3)
                    ->timeout(10)
                    ->get($url, [
                        'vehicleId' => $vehicle['id'],
                        'vehicleNo' => $vehicle['tVehicleNo'] ?? '',
                    ]);

            })->values()->all();
        });

        foreach ($vehicles as $vehicle) {

            $vehicleId = (int) $vehicle['id'];

            $response = $responses[(string) $vehicleId] ?? null;

            if (
                !$response instanceof \Illuminate\Http\Client\Response
                || !$response->successful()
            ) {
                $costs->put($vehicleId, null);
                continue;
            }

            $mainIssueCost = $response->json(
                'data.totals.withoutDiesel.mainIssueCost'
            );

            $costs->put(
                $vehicleId,
                is_numeric($mainIssueCost)
                    ? round((float) $mainIssueCost, 2)
                    : null
            );
        }

    } catch (\Throwable $e) {

        Log::warning('SCM vehicle issue cost fetch failed.', [
            'vehicleIds' => $vehicles->pluck('id')->all(),
            'error' => $e->getMessage(),
        ]);

        foreach ($vehicles as $vehicle) {
            $costs->put((int) $vehicle['id'], null);
        }
    }

    return $costs;
}
}
