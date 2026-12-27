<?php

namespace App\Http\Resources\Transport;

use App\Models\SettingArea;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TTripResource extends JsonResource
{
    public function toArray($request)
    {
        // $loadIds = is_array($this->loadPointIds)
        //     ? $this->loadPointIds
        //     : (json_decode($this->loadPointIds, true) ?? []);

        // $unloadIds = is_array($this->unloadPointIds)
        //     ? $this->unloadPointIds
        //     : (json_decode($this->unloadPointIds, true) ?? []);

        $decodeArray = function ($value) {
            if (is_array($value)) return $value;
            if ($value === null || $value === '') return [];

            $decoded = json_decode($value, true);
            return is_array($decoded) ? $decoded : [];
        };

        $loadIds = $decodeArray($this->loadPointIds);
        $unloadIds = $decodeArray($this->unloadPointIds);

        return [
            'id' => $this->id,
            'tripCode' => $this->trip_code,
            'companyId' => $this->companyId,
            'tripType' => $this->tripType,
            'voucherNumber' => $this->voucherNumber,
            'challanNumber' => $this->challanNumber,
            'tripTitle' => $this->tripTitle,
            'orderNo' => $this->orderNo,
            'gatePassNo' => $this->gatePassNo,

            'startDateTime' => $this->startDateTime,
            'unloadDateTime' => $this->unloadDateTime,

            // ✅ ids + name (আপনার আগের মতো)
            'loadPoints' => SettingArea::whereIn('id', $loadIds)->get(['id','area_name_en']),
            'unloadPoints' => SettingArea::whereIn('id', $unloadIds)->get(['id','area_name_en']),

            'vehicle' => [
                'vehicleArrangement' => $this->vehicleArrangement,
                'vehicle' => [
                    'id' => $this->vehicleInfo?->id,
                    'tVehicleNo' => $this->vehicleInfo?->tVehicleNo,
                    'numberPlate' => $this->vehicleInfo?->numberPlate,
                ],
                'outsideVehicleType' => $this->outsideVehicleType,
                'outsideVehicleSize' => $this->outsideVehicleSize,
                'vehicleNumber' => $this->vehicleNumber,
                'outsideDriverInfo' => $this->outsideDriverInfo,
                'outsideHelperInfo' => $this->outsideHelperInfo,
                'odometerStart' => $this->odometerStart,
                'odometerEnd' => $this->odometerEnd,

                'tank_capacity' => $this->tank_capacity,
                'opening_fuel_qty' => $this->opening_fuel_qty,
                'opening_fuel_is_full' => $this->opening_fuel_is_full,

                'driver' => [
                    'id' => $this->driverInfo?->id,
                    'employeeId' => $this->driverInfo?->employeeId,
                    'employeeName' => $this->driverInfo?->employeeName,
                ],
                'helper' => [
                    'id' => $this->helperInfo?->id,
                    'employeeId' => $this->helperInfo?->employeeId,
                    'employeeName' => $this->helperInfo?->employeeName,
                ],
                // vehicle wise latest active KMPL data
                'kmplInfo' => $this->whenLoaded('kmpls', function () {
                    $kmpl = $this->kmpls->first();

                    if (!$kmpl) {
                        return [];
                    }

                    return [
                        [
                            'id' => $kmpl->id,
                            'vehicleId' => $kmpl->vehicle_id,
                            'vehicleNo' => $kmpl->vehicle?->tVehicleNo,
                            'record_date' => $kmpl->record_date,
                            'status' => $kmpl->status,

                            'fuelInfo' => $kmpl->details->map(function ($detail) {
                                return [
                                    'id' => $detail->id,
                                    'fuel_type' => $detail->fuel_type,
                                    'standard_kmpl' => (float) $detail->standard_kmpl,
                                    'is_active' => $detail->is_active,
                                ];
                            })->values(),
                        ]
                    ];
                }),
            ],

            'cargo' => [
                'goods' => $this->goods,
                'qty' => $this->qty,
                'unit' => [
                    'id' => $this->unit?->id,
                    'name' => $this->unit?->name,
                ],
                'productIds' => $this->productIds,
            ],

            'customer' => [
                'customerId' => $this->customerId,
                'customerName' => $this->customerName,
                'referencePhone' => $this->referencePhone,

                'customerInfo' => [
                    'id' => $this->customerInfo?->id,
                    'tradeName' => $this->customerInfo?->tradeName,
                    'dealerCode' => $this->customerInfo?->dealerCode,
                    'phone' => $this->customerInfo?->phone,
                ],

                // ✅ incomes list
                'incomes' => TripIncomeResource::collection($this->whenLoaded('incomes')),

                // ✅ customerBills list (trip_customer_bills)
                // 'customerBills' => TripCustomerBillResource::collection($this->whenLoaded('customerBills')),
                'customerBillSummary' => [
                    'totalAmount' => (float) ($this->sum_customer_bill_amount ?? 0),

                    'byHead' => $this->whenLoaded('customerBillHeadTotals', function () {
                        return $this->customerBillHeadTotals->map(function ($r) {
                            return [
                                'head_id' => $r->head_id,
                                'head_name' => $r->accountLedgerName?->name,
                                'amount' => (float) ($r->head_amount ?? 0),
                                'date' => $r->date,
                                'voucher_number' => $r->voucher_number,
                            ];
                        })->values();
                    }),
                ],
                'customerBills' => $this->whenLoaded('customerBills', function () {
                    return $this->customerBills->map(function ($b) {
                        return [
                            'id'             => $b->id,
                            'head_id'        => $b->head_id,
                            'head_name'      => $b->accountLedgerName?->name,
                            'date'           => $b->date,
                            'voucher_number' => $b->voucher_number,
                            'amount'         => (float) $b->amount,
                            'status'         => $b->status,
                            'note'           => $b->note,
                        ];
                    })->values();
                }),

            ],
            //
                  // new grouped structure from trip_customer_bills
                  'clients' => $this->whenLoaded('customerBills', function () use ($decodeArray) {
                    return $this->customerBills
                        ->groupBy(function ($b) use ($decodeArray) {
                            return json_encode([
                                'customer_id' => $b->customer_id,
                                'referenceName'  => $b->referenceName,
                                'phoneNumber' => $b->phoneNumber,
                                'loadPointIds' => $decodeArray($b->loadPointIds),
                                'unloadPointIds' => $decodeArray($b->unloadPointIds),
                                'tripType' => $b->tripType,
                            ]);
                        })
                        ->map(function ($rows) use ($decodeArray) {
                            $first = $rows->first();

                            $clientLoadIds = $decodeArray($first->loadPointIds);
                            $clientUnloadIds = $decodeArray($first->unloadPointIds);

                            return [
                                'customerId' => $first->customer_id,
                                'referenceName'  => $first->referenceName,
                                'referencePhone' => $first->phoneNumber,
                                'loadPointIds' => $clientLoadIds,
                                'unloadPointIds' => $clientUnloadIds,
                                'loadPointName' => SettingArea::whereIn('id', $clientLoadIds)->pluck('area_name_en')->values(),
                                'unloadPointName' => SettingArea::whereIn('id', $clientUnloadIds)->pluck('area_name_en')->values(),
                                'note' => null, // client note আলাদা column নাই
                                'tripType' => $first->tripType,

                                'ClientBill' => $rows->map(function ($b) {
                                    return [
                                        'id' => $b->id,
                                        'customer_id' => $b->customer_id,
                                        'head_id' => $b->head_id,
                                        'head_name' => $b->accountLedgerName?->name,
                                        'date' => $b->date,
                                        'voucher_number' => $b->voucher_number,
                                        'phone' => $b->phoneNumber,
                                        'amount' => (float) $b->amount,
                                        'note' => $b->note,
                                        'status' => $b->status,
                                    ];
                                })->values(),
                            ];
                        })
                        ->values();
                }),

            //

            // ✅ suppliers
            'suppliers' => TripSupplierBillResource::collection($this->whenLoaded('supplierBills')),

            // ✅ other lists
            'tripPoints' => TTripPointResource::collection($this->whenLoaded('points')),
            'expenses' => TripExpenseResource::collection($this->whenLoaded('expenses')),
            'fuels' => FuelIssueResource::collection($this->whenLoaded('fuels')),

            'tripFuelDetails' => TripFuelDetailResource::collection($this->whenLoaded('tripFuelDetails')),
            'fuelCalculation' => [
                'closing_fill_qty' => $this->closing_fill_qty,
                'closing_remaining_qty' => $this->closing_remaining_qty,
                'trip_fuel_consumed_qty' => $this->trip_fuel_consumed_qty,
                'trip_fuel_avg_rate' => $this->trip_fuel_avg_rate,
                'trip_fuel_total_cost' => $this->trip_fuel_total_cost,
                'trip_km' => $this->trip_km,
                'avg_mileage' => $this->avg_mileage,
                'fuel_calc_method' => $this->fuel_calc_method,
            ],
            'suspenseIssues' => TripSuspenseIssueResource::collection($this->whenLoaded('suspenseIssues')),

            // ✅ totals (Controller withSum data)
            'totals' => [
                'supplierAmount'     => (float) ($this->sum_supplier_amount ?? 0),
                'incomeAmount'       => (float) ($this->sum_income_amount ?? 0),
                'customerBillAmount' => (float) ($this->sum_customer_bill_amount ?? 0),
                'expenseAmount'      => (float) ($this->sum_expense_amount ?? 0),
                'advanceAmount'      => (float) ($this->sum_advance_amount ?? 0),
                'outSidefuelQty'            => (float) ($this->sum_trip_fuel_qty ?? 0),
                'outSidefuelAmount'         => (float) ($this->sum_trip_fuel_amount ?? 0),
                'insideSidefuelQty'            => (float) ($this->in_sum_trip_fuel_qty ?? 0),
                'inSidefuelAmount'         => (float) ($this->in_sum_trip_fuel_amount ?? 0),
            ],

            'tripSuspensAmount' => $this->tripSuspensAmount,
            'note' => $this->note,
            'status' => $this->status,

            'crBy' => $this->creator?->name,
            'appBy' => $this->approver?->name,

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
