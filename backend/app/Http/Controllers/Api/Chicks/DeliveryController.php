<?php

namespace App\Http\Controllers\Api\Chicks;

use App\Http\Controllers\Controller;
use App\Http\Requests\Chicks\DeliveryRequest;
use App\Http\Resources\Chicks\DeliveryInfoResource;
use App\Models\DeliveryDetail;
use App\Models\DeliveryInfo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\ChicksSalesDetail;
use Illuminate\Support\Facades\Schema;
class DeliveryController extends Controller
{

    public function index000(Request $request)
    {

        $oneYearAgo = now()->subYear()->toDateString();
        $today      = today()->toDateString();
        $startDate  = ['startDate'] ?? $oneYearAgo;
        $endDate    = ['endDate']   ?? $today;
        $limit      = ['limit']     ?? 50;

        // routeId normalize
        $routeFilter = ['routeId'] ?? null;
        $routeIds = is_array($routeFilter)
            ? array_values(array_filter($routeFilter, fn($v) => is_numeric($v)))
            : (is_numeric($routeFilter) ? [(int)$routeFilter] : []);

        // 2) Base query
        $base = DeliveryInfo::query()
            ->whereBetween(DB::raw('"invoiceDate"'), [$startDate, $endDate])
            ->when(['dealerId'] ?? null, fn($q,$v) => $q->where('dealerId', $v))
            ->when(['saleId']   ?? null, fn($q,$v) => $q->where('saleId', $v))
            ->when(['status']   ?? null, fn($q,$v) => $q->where('status', $v))
            ->when(!empty($routeIds), fn($q) => $q->whereIn('routeId', $routeIds));

        if (!empty($validated['pId'])) {
            $pId = (int)['pId'];
            $base->whereHas('deliveryDetails', fn($d) => $d->where('pId', $pId));
        }
        if (!empty($validated['childCategoryId'])) {
            $ccId = (int)['childCategoryId'];
            $base->whereHas('deliveryDetails.product', fn($p) => $p->where('childCategoryId', $ccId));
        }

        // 3) Page unique saleIds
        $groupPage = (clone $base)
            ->whereNotNull('saleId')
            ->selectRaw('"saleId", MAX("invoiceDate") as last_invoice_date, COUNT(*) as deliveries_count')
            ->groupBy(DB::raw('"saleId"'))
            ->orderByDesc('last_invoice_date')
            ->paginate($limit);

        $saleIds = collect($groupPage->items())->pluck('saleId')->filter()->values();
        if ($saleIds->isEmpty()) {
            return response()->json([
                'message' => 'Success!',
                'data'    => [],
                'meta'    => [
                    'current_page' => $groupPage->currentPage(),
                    'last_page'    => $groupPage->lastPage(),
                    'per_page'     => $groupPage->perPage(),
                    'total'        => $groupPage->total(),
                ],
            ]);
        }

        // 4) Fetch deliveries for those saleIds + JOIN sales_employees_flat
        $deliveries = (clone $base)
            ->whereIn('delivery_infos.saleId', $saleIds)
            ->leftJoin('sales_employees_flat as drv', 'drv.id', '=', 'delivery_infos.driverId')
            ->leftJoin('sales_employees_flat as hlp', 'hlp.id', '=', 'delivery_infos.helperId')
            ->select([
                // delivery columns
                'delivery_infos.id','delivery_infos.dealerId','delivery_infos.sectorId',
                'delivery_infos.saleId','delivery_infos.routeId','delivery_infos.driverId','delivery_infos.helperId',
                'delivery_infos.invoiceDate','delivery_infos.deliveryDate','delivery_infos.isOurEmployee',
                'delivery_infos.outDriverInfo','delivery_infos.isOutDriver','delivery_infos.receiverType',
                'delivery_infos.recName','delivery_infos.recPhone','delivery_infos.dAddress','delivery_infos.note',
                'delivery_infos.crBy','delivery_infos.appBy','delivery_infos.deliveryBy','delivery_infos.status',
                'delivery_infos.vehicleId','delivery_infos.outSideVehicleInfo','delivery_infos.distanceInfo',

                // driver (drv) aliased fields
                DB::raw('drv.id               as driver_emp_id'),
                DB::raw('drv."employeeName"   as driver_name'),
                DB::raw('drv."phone_number"   as driver_phone'),
                DB::raw('drv."designationName" as driver_designation'),
                DB::raw('drv."departmentName"  as driver_department'),

                // helper (hlp) aliased fields
                DB::raw('hlp.id               as helper_emp_id'),
                DB::raw('hlp."employeeName"   as helper_name'),
                DB::raw('hlp."phone_number"   as helper_phone'),
                DB::raw('hlp."designationName" as helper_designation'),
            ])
            ->with([
                'dealer:id,tradeName,dealerCode,contactPerson,phone',
                'sector:id,name,description',
                'chicks:id,chicksId,dealerId',
                'chicks.dealer:id,dealerCode,tradeName,contactPerson,phone,zoneId',
                'chicks.dealer.zone:id,zoneName',
                'road:id,name',
                // (optional: keep old relations if you still use them anywhere)
                'vehicle:id,vehicleNo,vehicleType,brand,model,capacityKg,boxQty',
                'deliveryDetails:id,deliveryId,pId,batchNo,sQty,recQty,dQty',
                'deliveryDetails.product:id,childCategoryId,productName',
                'deliveryDetails.product.childCategory:id,childCategoryName',
            ])
            ->orderBy('delivery_infos.saleId')
            ->orderBy('delivery_infos.invoiceDate')
            ->orderBy('delivery_infos.id')
            ->get()
            ->groupBy('saleId');

        // helper: convert row -> payload including driver/helper info from join
        $rowToPayload = function ($row) use ($request) {
            $payload = (new DeliveryInfoResource($row))->toArray($request);

            $payload['driverInfo'] = [
                'id'          => $row->driver_emp_id ?: $row->driverId,
                'name'        => $row->driver_name,
                'phone'       => $row->driver_phone,
                'designation' => $row->driver_designation,
                'department'  => $row->driver_department,
                'sector'      => $row->driver_sector,
                'company'     => $row->driver_company,
            ];
            $payload['helperInfo'] = [
                'id'          => $row->helper_emp_id ?: $row->helperId,
                'name'        => $row->helper_name,
                'phone'       => $row->helper_phone,
                'designation' => $row->helper_designation,
                'department'  => $row->helper_department,
                'sector'      => $row->helper_sector,
                'company'     => $row->helper_company,
            ];

            return $payload;
        };

        // 5) ChicksSaleDetails (unchanged)
        $saleDetailsMap = ChicksSalesDetail::query()
            ->whereIn('chicksId', $saleIds)
            ->select([
                'id','chicksId','categoryId','subCategoryId','childCategoryId',
                'pId','invoiceName','saleQty','dQty','zonePrice','salePrice','batchNo','note'
            ])
            ->with([
                'product:id,productName,childCategoryId',
                'product.childCategory:id,childCategoryName',
            ])
            ->orderBy('id')
            ->get()
            ->groupBy('chicksId');

        // 6) Build grouped payload (now uses $rowToPayload everywhere)
        $result = [];
        foreach ($groupPage->items() as $grp) {
            $sid        = $grp->saleId;
            $groupItems = $deliveries->get($sid, collect());

            $mains = $groupItems->filter(fn($row) => $row->receiverType === 'main');
            $main  = $mains->first() ?: $groupItems->first();
            $subs  = $groupItems->reject(fn($row) => $row->receiverType === 'main')->values();

            $combined = $groupItems
                ->sortBy([
                    fn($a,$b) => strcmp((string)$a->invoiceDate, (string)$b->invoiceDate),
                    fn($a,$b) => $a->id <=> $b->id,
                ])
                ->sortBy(fn($row) => $row->receiverType === 'main' ? 0 : 1)
                ->values()
                ->map(function ($row) use ($rowToPayload) {
                    $payload = $rowToPayload($row);
                    $payload['role'] = ($row->receiverType === 'main') ? 'main' : 'sub';
                    return $payload;
                });

            $saleDetails = ($saleDetailsMap->get($sid) ?? collect())->map(function ($d) {
                return [
                    'id'            => $d->id,
                    'pId'           => $d->pId,
                    'invoiceName'   => $d->invoiceName,
                    'batchNo'       => $d->batchNo,
                    'saleQty'       => (float)$d->saleQty,
                    'dQty'          => (float)$d->dQty,
                    'zonePrice'     => (float)$d->zonePrice,
                    'salePrice'     => (float)$d->salePrice,
                    'categoryId'    => $d->categoryId,
                    'subCategoryId' => $d->subCategoryId,
                    'childCategoryId'=> $d->childCategoryId,
                    'product'       => [
                        'id'   => optional($d->product)->id,
                        'name' => optional($d->product)->productName,
                        'childCategory' => [
                            'id'   => optional(optional($d->product)->childCategory)->id,
                            'name' => optional(optional($d->product)->childCategory)->childCategoryName,
                        ],
                    ],
                    'note'          => $d->note,
                ];
            })->values();

            $result[] = [
                'saleId'            => $sid,
                'lastInvoiceDate'   => $grp->last_invoice_date,
                'deliveriesCount'   => (int)$grp->deliveries_count,
                'deliveries'        => $combined,
                'mainDelivery'      => $main ? $rowToPayload($main) : null,            // ✅ includes driver/helper
                'subDeliveries'     => $subs->map($rowToPayload)->values(),            // ✅ includes driver/helper
                'saleDetails'       => $saleDetails,
            ];
        }

        // 7) Response
        return response()->json([
            'message' => 'Success!',
            'data'    => $result,
            'meta'    => [
                'current_page' => $groupPage->currentPage(),
                'last_page'    => $groupPage->lastPage(),
                'per_page'     => $groupPage->perPage(),
                'total'        => $groupPage->total(),
            ],
        ]);
    }


    public function index99(Request $request)
    {
        // 0) Filters (no validation)
        $oneYearAgo = now()->subYear()->toDateString();
        $today      = today()->toDateString();

        $dealerId   = $request->input('dealerId');
        $saleIdF    = $request->input('saleId');
        $status     = $request->input('status');
        $startDate  = $request->input('startDate', $oneYearAgo);
        $endDate    = $request->input('endDate', $today);
        $limit      = (int) $request->input('limit',50);
        $pIdF       = $request->input('pId');
        $ccIdF      = $request->input('childCategoryId');

        $routeFilter = $request->input('routeId');
        $routeIds = is_array($routeFilter)
            ? array_values(array_filter($routeFilter, fn($v) => is_numeric($v)))
            : (is_numeric($routeFilter) ? [(int)$routeFilter] : []);

        // 1) Base
        $base = DeliveryInfo::query()
            ->whereBetween('delivery_infos.invoiceDate', [$startDate, $endDate])
            ->when($dealerId, fn($q,$v) => $q->where('dealerId', $v))
            ->when($saleIdF, fn($q,$v) => $q->where('saleId', $v))
            ->when($status,  fn($q,$v) => $q->where('status', $v))
            ->when(!empty($routeIds), fn($q) => $q->whereIn('routeId', $routeIds));

        // EXISTS filters (faster on PG)
        if (is_numeric($pIdF)) {
            $pid = (int) $pIdF;
            $base->whereExists(function ($sub) use ($pid) {
                $sub->select(DB::raw(1))
                    ->from('delivery_details as dd')
                    ->whereColumn('dd.deliveryId', 'delivery_infos.id')
                    ->where('dd.pId', $pid);
            });
        }
        if (is_numeric($ccIdF)) {
            $cc = (int) $ccIdF;
            $base->whereExists(function ($sub) use ($cc) {
                $sub->select(DB::raw(1))
                    ->from('delivery_details as dd')
                    ->join('products as p', 'p.id', '=', 'dd.pId')
                    ->whereColumn('dd.deliveryId', 'delivery_infos.id')
                    ->where('p.childCategoryId', $cc);
            });
        }

        // 2) Page unique saleIds
        // 3) Page unique saleIds  ✅ fully-quoted columns
        $groupPage = (clone $base)
        ->whereNotNull(DB::raw('"delivery_infos"."saleId"'))
        ->select([
            DB::raw('"delivery_infos"."saleId" as "saleId"'),
            DB::raw('MAX("delivery_infos"."invoiceDate") as last_invoice_date'),
            DB::raw('COUNT(*) as deliveries_count'),
        ])
        ->groupBy(DB::raw('"delivery_infos"."saleId"'))
        ->orderByDesc('last_invoice_date')
        ->paginate($limit);


        $saleIds = collect($groupPage->items())->pluck('saleId')->filter()->values()->all();
        if (empty($saleIds)) {
            return response()->json([
                'message' => 'Success!',
                'data'    => [],
                'meta'    => [
                    'current_page' => $groupPage->currentPage(),
                    'last_page'    => $groupPage->lastPage(),
                    'per_page'     => $groupPage->perPage(),
                    'total'        => $groupPage->total(),
                ],
            ]);
        }

        // 3) Deliveries + JOIN driver/helper (NO manual quotes in ON)
            $deliveries = (clone $base)
            ->whereIn(DB::raw('"delivery_infos"."saleId"'), $saleIds)   // ✅ quoted
            ->leftJoin('sales_employees_flat as drv', 'drv.id', '=', 'delivery_infos.driverId')
            ->leftJoin('sales_employees_flat as hlp', 'hlp.id', '=', 'delivery_infos.helperId')
            ->select([
                'delivery_infos.id','delivery_infos.dealerId','delivery_infos.sectorId',
                'delivery_infos.saleId','delivery_infos.routeId','delivery_infos.driverId','delivery_infos.helperId',
                'delivery_infos.invoiceDate','delivery_infos.deliveryDate','delivery_infos.isOurEmployee',
                'delivery_infos.outDriverInfo','delivery_infos.isOutDriver','delivery_infos.receiverType',
                'delivery_infos.recName','delivery_infos.recPhone','delivery_infos.dAddress','delivery_infos.note',
                'delivery_infos.crBy','delivery_infos.appBy','delivery_infos.deliveryBy','delivery_infos.dOrderId','delivery_infos.status',
                'delivery_infos.vehicleId','delivery_infos.outSideVehicleInfo','delivery_infos.distanceInfo',
                DB::raw('drv.id as driver_emp_id'),
                DB::raw('drv."employeeName" as driver_name'),
                DB::raw('drv."phone_number" as driver_phone'),
                DB::raw('drv."designationName" as driver_designation'),
                DB::raw('drv."departmentName"  as driver_department'),

                DB::raw('hlp.id as helper_emp_id'),
                DB::raw('hlp."employeeName" as helper_name'),
                DB::raw('hlp."phone_number" as helper_phone'),
                DB::raw('hlp."designationName" as helper_designation'),
                DB::raw('hlp."departmentName"  as helper_department'),
            ])
            ->with([
                'dealer:id,tradeName,dealerCode,contactPerson,phone',
                'sector:id,name,description',
                'chicks:id,chicksId,dealerId',
                'chicks.dealer:id,dealerCode,tradeName,contactPerson,phone,zoneId',
                'chicks.dealer.zone:id,zoneName',
                'road:id,name',
                'vehicle:id,vehicleNo,vehicleType,brand,model,capacityKg,boxQty',
                'deliveryDetails:id,deliveryId,pId,batchNo,sQty,recQty,dQty',
                'deliveryDetails.product:id,childCategoryId,productName,sizeOrWeight,shortName',
                'deliveryDetails.product.childCategory:id,childCategoryName',
            ])
            ->orderBy('delivery_infos.saleId')
            ->orderBy('delivery_infos.invoiceDate')
            ->orderBy('delivery_infos.id')
            ->get()
            ->groupBy('saleId');

        // 4) row -> payload
        $rowToPayload = function ($row) use ($request) {
            $payload = (new DeliveryInfoResource($row))->toArray($request);

            $payload['driverInfo'] = [
                'id'          => $row->driver_emp_id ?: $row->driverId,
                'name'        => $row->driver_name,
                'phone'       => $row->driver_phone,
                'designation' => $row->driver_designation,
                'department'  => $row->driver_department,

            ];
            $payload['helperInfo'] = [
                'id'          => $row->helper_emp_id ?: $row->helperId,
                'name'        => $row->helper_name,
                'phone'       => $row->helper_phone,
                'designation' => $row->helper_designation,
                'department'  => $row->helper_department,
            ];

            return $payload;
        };

        // 5) sale details
        $saleDetailsMap = ChicksSalesDetail::query()
            ->whereIn('chicksId', $saleIds)
            ->select([
                'id','chicksId','categoryId','subCategoryId','childCategoryId',
                'pId','invoiceName','saleQty','dQty','zonePrice','salePrice','batchNo','note'
            ])
            ->with([
                'product:id,productName,sizeOrWeight,shortName,childCategoryId',
                'product.childCategory:id,childCategoryName',
            ])
            ->orderBy('id')
            ->get()
            ->groupBy('chicksId');

        // 6) Build response
        $result = [];
        foreach ($groupPage->items() as $grp) {
            $sid        = $grp->saleId;
            $groupItems = $deliveries->get($sid, collect());

            $mains = $groupItems->filter(fn($row) => $row->receiverType === 'main');
            $main  = $mains->first() ?: $groupItems->first();
            $subs  = $groupItems->reject(fn($row) => $row->receiverType === 'main')->values();

            $combined = $groupItems
                ->sortBy([
                    fn($a,$b) => strcmp((string)$a->invoiceDate, (string)$b->invoiceDate),
                    fn($a,$b) => $a->id <=> $b->id,
                ])
                ->sortBy(fn($row) => $row->receiverType === 'main' ? 0 : 1)
                ->values()
                ->map(function ($row) use ($rowToPayload) {
                    $payload = $rowToPayload($row);
                    $payload['role'] = ($row->receiverType === 'main') ? 'main' : 'sub';
                    return $payload;
                });

            $saleDetails = ($saleDetailsMap->get($sid) ?? collect())->map(function ($d) {
                return [
                    'id'            => $d->id,
                    'pId'           => $d->pId,
                    'invoiceName'   => $d->invoiceName,
                    'batchNo'       => $d->batchNo,
                    'saleQty'       => (float)$d->saleQty,
                    'dQty'          => (float)$d->dQty,
                    'zonePrice'     => (float)$d->zonePrice,
                    'salePrice'     => (float)$d->salePrice,
                    'categoryId'    => $d->categoryId,
                    'subCategoryId' => $d->subCategoryId,
                    'childCategoryId'=> $d->childCategoryId,
                    'product'       => [
                        'id'   => optional($d->product)->id,
                        'name' => optional($d->product)->productName,
                        'sizeOrWeight' => optional($d->product)->sizeOrWeight,
                        'shortName' => optional($d->product)->shortName,

                        'childCategory' => [
                            'id'   => optional(optional($d->product)->childCategory)->id,
                            'name' => optional(optional($d->product)->childCategory)->childCategoryName,
                        ],
                    ],
                    'note'          => $d->note,
                ];
            })->values();

            $result[] = [
                'saleId'            => $sid,
                'lastInvoiceDate'   => $grp->last_invoice_date,
                'deliveriesCount'   => (int)$grp->deliveries_count,
                'deliveries'        => $combined,
                'mainDelivery'      => $main ? $rowToPayload($main) : null,
                'subDeliveries'     => $subs->map($rowToPayload)->values(),
                'saleDetails'       => $saleDetails,
            ];
        }

        return response()->json([
            'message' => 'Success!',
            'data'    => $result,
            'meta'    => [
                'current_page' => $groupPage->currentPage(),
                'last_page'    => $groupPage->lastPage(),
                'per_page'     => $groupPage->perPage(),
                'total'        => $groupPage->total(),
            ],
        ]);
    }

    public function index(Request $request)
    {
        // 0) Defaults
        $oneYearAgo = now()->subYear()->toDateString();
        $today      = today()->toDateString();

        // ---- Read raw inputs
        $dealerId   = $request->input('dealerId');       // can be "" -> ignored
        $saleIdF    = $request->input('saleId');         // can be "" -> ignored
        $startDate  = $request->input('startDate', $oneYearAgo);
        $endDate    = $request->input('endDate', $today);
        $limit      = (int) $request->input('limit', 50);
        $search     = trim((string) $request->input('search', '')); // optional global search
        $pIdRaw     = $request->input('pId');            // "", "23"
        $ccIdRaw    = $request->input('childCategoryId');// "", "102"

        // ---- Normalize status to array: supports "pending", "pending,approved", ["pending","approved"]
        $rawStatus = $request->input('status');
        if (is_string($rawStatus)) {
            $statusIn = array_values(array_filter(array_map('trim', explode(',', $rawStatus))));
        } elseif (is_array($rawStatus)) {
            $statusIn = array_values(array_filter(array_map('trim', $rawStatus)));
        } else {
            $statusIn = [];
        }

        // ---- Normalize routeId to array: supports "", "7", "3,7,9", [3,7,9]
        $rawRoute = $request->input('routeId');
        if (is_string($rawRoute)) {
            $routeIds = array_values(array_filter(array_map(
                fn($v) => is_numeric($v) ? (int) $v : null,
                array_map('trim', explode(',', $rawRoute))
            )));
        } elseif (is_array($rawRoute)) {
            $routeIds = array_values(array_filter($rawRoute, fn($v) => is_numeric($v)));
        } else {
            $routeIds = [];
        }

        // ---- Numeric filters (ignore if empty)
        $pIdF  = (is_numeric($pIdRaw))  ? (int) $pIdRaw  : null;
        $ccIdF = (is_numeric($ccIdRaw)) ? (int) $ccIdRaw : null;

        // 1) Base
        $base = DeliveryInfo::query()
            ->whereBetween('delivery_infos.invoiceDate', [$startDate, $endDate])
            ->when(!empty($dealerId), fn($q,$v) => $q->where('dealerId', $v))
            ->when(!empty($saleIdF), fn($q,$v) => $q->where('saleId', $v))
            ->when(!empty($statusIn), fn($q)    => $q->whereIn('status', $GLOBALS['statusIn'] ?? $statusIn))
            ->when(!empty($routeIds), fn($q)    => $q->whereIn('routeId', $GLOBALS['routeIds'] ?? $routeIds));

        // EXISTS: product filter
        if ($pIdF !== null) {
            $base->whereExists(function ($sub) use ($pIdF) {
                $sub->select(DB::raw(1))
                    ->from('delivery_details as dd')
                    ->whereColumn('dd.deliveryId', 'delivery_infos.id')
                    ->where('dd.pId', $pIdF);
            });
        }
        // EXISTS: childCategory filter
        if ($ccIdF !== null) {
            $base->whereExists(function ($sub) use ($ccIdF) {
                $sub->select(DB::raw(1))
                    ->from('delivery_details as dd')
                    ->join('products as p', 'p.id', '=', 'dd.pId')
                    ->whereColumn('dd.deliveryId', 'delivery_infos.id')
                    ->where('p.childCategoryId', $ccIdF);
            });
        }

        // 1.1) GLOBAL SEARCH (optional, fast via EXISTS + ILIKE for Postgres)
        if ($search !== '') {
            $s    = str_replace(['%', '_'], ['\%','\_'], $search);
            $like = "%{$s}%";

            $base->where(function ($q) use ($like) {
                // direct fields
                $q->orWhere('delivery_infos.saleId', 'ILIKE', $like)
                  ->orWhere('delivery_infos.recName', 'ILIKE', $like)
                  ->orWhere('delivery_infos.recPhone', 'ILIKE', $like)
                  ->orWhere('delivery_infos.dAddress', 'ILIKE', $like)
                  ->orWhere('delivery_infos.outDriverInfo', 'ILIKE', $like)
                  ->orWhere('delivery_infos.outSideVehicleInfo', 'ILIKE', $like);

                // dealer
                $q->orWhereExists(function ($sub) use ($like) {
                    $sub->select(DB::raw(1))
                        ->from('dealers as d')
                        ->whereColumn('d.id', 'delivery_infos.dealerId')
                        ->where(function ($w) use ($like) {
                            $w->where('d.tradeName', 'ILIKE', $like)
                              ->orWhere('d.dealerCode', 'ILIKE', $like)
                              ->orWhere('d.contactPerson', 'ILIKE', $like)
                              ->orWhere('d.phone', 'ILIKE', $like);
                        });
                });

                // route (roads)
                $q->orWhereExists(function ($sub) use ($like) {
                    $sub->select(DB::raw(1))
                        ->from('roads as r')
                        ->whereColumn('r.id', 'delivery_infos.routeId')
                        ->where('r.name', 'ILIKE', $like);
                });

                // driver/helper (sales_employees_flat)
                $q->orWhereExists(function ($sub) use ($like) {
                    $sub->select(DB::raw(1))
                        ->from('sales_employees_flat as e')
                        ->whereColumn('e.id', 'delivery_infos.driverId')
                        ->where(function ($w) use ($like) {
                            $w->where('e."employeeName"', 'ILIKE', $like)
                              ->orWhere('e."phone_number"', 'ILIKE', $like)
                              ->orWhere('e."designationName"', 'ILIKE', $like)
                              ->orWhere('e."departmentName"', 'ILIKE', $like);
                        });
                })->orWhereExists(function ($sub) use ($like) {
                    $sub->select(DB::raw(1))
                        ->from('sales_employees_flat as e2')
                        ->whereColumn('e2.id', 'delivery_infos.helperId')
                        ->where(function ($w) use ($like) {
                            $w->where('e2."employeeName"', 'ILIKE', $like)
                              ->orWhere('e2."phone_number"', 'ILIKE', $like)
                              ->orWhere('e2."designationName"', 'ILIKE', $like)
                              ->orWhere('e2."departmentName"', 'ILIKE', $like);
                        });
                });

                // products / childCategory / batch / invoiceName via details
                $q->orWhereExists(function ($sub) use ($like) {
                    $sub->select(DB::raw(1))
                        ->from('delivery_details as dd')
                        ->join('products as p', 'p.id', '=', 'dd.pId')
                        ->leftJoin('child_categories as cc', 'cc.id', '=', 'p.childCategoryId')
                        ->whereColumn('dd.deliveryId', 'delivery_infos.id')
                        ->where(function ($w) use ($like) {
                            $w->where('p.productName', 'ILIKE', $like)
                              ->orWhere('p.shortName', 'ILIKE', $like)
                              ->orWhere('dd.batchNo', 'ILIKE', $like)
                              ->orWhere('dd.invoiceName', 'ILIKE', $like)
                              ->orWhere('cc.childCategoryName', 'ILIKE', $like);
                        });
                });

                // vehicles
                $q->orWhereExists(function ($sub) use ($like) {
                    $sub->select(DB::raw(1))
                        ->from('vehicles as v')
                        ->whereColumn('v.id', 'delivery_infos.vehicleId')
                        ->where(function ($w) use ($like) {
                            $w->where('v.vehicleNo', 'ILIKE', $like)
                              ->orWhere('v.vehicleType', 'ILIKE', $like)
                              ->orWhere('v.brand', 'ILIKE', $like)
                              ->orWhere('v.model', 'ILIKE', $like);
                        });
                });
            });
        }

        // 2) Group page (unique saleIds)
        $groupQuery = (clone $base)
            ->whereNotNull(DB::raw('"delivery_infos"."saleId"'))
            ->select([
                DB::raw('"delivery_infos"."saleId" as "saleId"'),
                DB::raw('MAX("delivery_infos"."invoiceDate") as last_invoice_date'),
                DB::raw('COUNT(*) as deliveries_count'),
            ])
            ->groupBy(DB::raw('"delivery_infos"."saleId"'))
            ->orderByDesc(DB::raw('MAX("delivery_infos"."invoiceDate")'));

        $groupPage = $groupQuery->paginate($limit);

        $saleIds = collect($groupPage->items())->pluck('saleId')->filter()->values()->all();
        if (empty($saleIds)) {
            return response()->json([
                'message' => 'Success!',
                'data'    => [],
                'meta'    => [
                    'current_page' => $groupPage->currentPage(),
                    'last_page'    => $groupPage->lastPage(),
                    'per_page'     => $groupPage->perPage(),
                    'total'        => $groupPage->total(),
                    'filters'      => [
                        'dealerId' => $dealerId,
                        'saleId'   => $saleIdF,
                        'status'   => $statusIn,
                        'startDate'=> $startDate,
                        'endDate'  => $endDate,
                        'routeId'  => $routeIds,
                        'pId'      => $pIdF,
                        'childCategoryId' => $ccIdF,
                        'search'   => $search,
                    ],
                ],
            ]);
        }

        // 3) Fetch deliveries (joins only for driver/helper labels)
        $deliveries = (clone $base)
            ->whereIn(DB::raw('"delivery_infos"."saleId"'), $saleIds)
            ->leftJoin('sales_employees_flat as drv', 'drv.id', '=', 'delivery_infos.driverId')
            ->leftJoin('sales_employees_flat as hlp', 'hlp.id', '=', 'delivery_infos.helperId')
            ->select([
                'delivery_infos.id','delivery_infos.dealerId','delivery_infos.sectorId',
                'delivery_infos.saleId','delivery_infos.routeId','delivery_infos.driverId','delivery_infos.helperId',
                'delivery_infos.invoiceDate','delivery_infos.deliveryDate','delivery_infos.isOurEmployee',
                'delivery_infos.outDriverInfo','delivery_infos.isOutDriver','delivery_infos.receiverType',
                'delivery_infos.recName','delivery_infos.recPhone','delivery_infos.dAddress','delivery_infos.note',
                'delivery_infos.crBy','delivery_infos.appBy','delivery_infos.deliveryBy','delivery_infos.dOrderId','delivery_infos.status',
                'delivery_infos.vehicleId','delivery_infos.outSideVehicleInfo','delivery_infos.distanceInfo',
                DB::raw('drv.id as driver_emp_id'),
                DB::raw('drv."employeeName" as driver_name'),
                DB::raw('drv."phone_number" as driver_phone'),
                DB::raw('drv."designationName" as driver_designation'),
                DB::raw('drv."departmentName"  as driver_department'),
                DB::raw('hlp.id as helper_emp_id'),
                DB::raw('hlp."employeeName" as helper_name'),
                DB::raw('hlp."phone_number" as helper_phone'),
                DB::raw('hlp."designationName" as helper_designation'),
                DB::raw('hlp."departmentName"  as helper_department'),
            ])
            ->with([
                'dealer:id,tradeName,dealerCode,contactPerson,phone',
                'sector:id,name,description',
                'chicks:id,chicksId,dealerId',
                'chicks.dealer:id,dealerCode,tradeName,contactPerson,phone,zoneId',
                'chicks.dealer.zone:id,zoneName',
                'road:id,name',
                'vehicle:id,vehicleNo,vehicleType,brand,model,capacityKg,boxQty',
                'deliveryDetails:id,deliveryId,pId,batchNo,sQty,recQty,dQty',
                'deliveryDetails.product:id,childCategoryId,productName,sizeOrWeight,shortName',
                'deliveryDetails.product.childCategory:id,childCategoryName',
            ])
            ->orderBy('delivery_infos.saleId')
            ->orderBy('delivery_infos.invoiceDate')
            ->orderBy('delivery_infos.id')
            ->get()
            ->groupBy('saleId');

        // 4) Row -> payload
        $rowToPayload = function ($row) use ($request) {
            $payload = (new DeliveryInfoResource($row))->toArray($request);
            $payload['driverInfo'] = [
                'id'          => $row->driver_emp_id ?: $row->driverId,
                'name'        => $row->driver_name,
                'phone'       => $row->driver_phone,
                'designation' => $row->driver_designation,
                'department'  => $row->driver_department,
            ];
            $payload['helperInfo'] = [
                'id'          => $row->helper_emp_id ?: $row->helperId,
                'name'        => $row->helper_name,
                'phone'       => $row->helper_phone,
                'designation' => $row->helper_designation,
                'department'  => $row->helper_department,
            ];
            return $payload;
        };

        // 5) Sale details (chicksId == saleId)
        $saleDetailsMap = ChicksSalesDetail::query()
            ->whereIn('chicksId', $saleIds)
            ->select([
                'id','chicksId','categoryId','subCategoryId','childCategoryId',
                'pId','invoiceName','saleQty','dQty','zonePrice','salePrice','batchNo','note'
            ])
            ->with([
                'product:id,productName,sizeOrWeight,shortName,childCategoryId',
                'product.childCategory:id,childCategoryName',
            ])
            ->orderBy('id')
            ->get()
            ->groupBy('chicksId');

        // 6) Build response
        $result = [];
        foreach ($groupPage->items() as $grp) {
            $sid        = $grp->saleId;
            $groupItems = $deliveries->get($sid, collect());

            $mains = $groupItems->filter(fn($row) => $row->receiverType === 'main');
            $main  = $mains->first() ?: $groupItems->first();
            $subs  = $groupItems->reject(fn($row) => $row->receiverType === 'main')->values();

            $combined = $groupItems
                ->sortBy([
                    fn($a,$b) => strcmp((string)$a->invoiceDate, (string)$b->invoiceDate),
                    fn($a,$b) => $a->id <=> $b->id,
                ])
                ->sortBy(fn($row) => $row->receiverType === 'main' ? 0 : 1)
                ->values()
                ->map(function ($row) use ($rowToPayload) {
                    $payload = $rowToPayload($row);
                    $payload['role'] = ($row->receiverType === 'main') ? 'main' : 'sub';
                    return $payload;
                });

            $saleDetails = ($saleDetailsMap->get($sid) ?? collect())->map(function ($d) {
                return [
                    'id'            => $d->id,
                    'pId'           => $d->pId,
                    'invoiceName'   => $d->invoiceName,
                    'batchNo'       => $d->batchNo,
                    'saleQty'       => (float)$d->saleQty,
                    'dQty'          => (float)$d->dQty,
                    'zonePrice'     => (float)$d->zonePrice,
                    'salePrice'     => (float)$d->salePrice,
                    'categoryId'    => $d->categoryId,
                    'subCategoryId' => $d->subCategoryId,
                    'childCategoryId'=> $d->childCategoryId,
                    'product'       => [
                        'id'   => optional($d->product)->id,
                        'name' => optional($d->product)->productName,
                        'sizeOrWeight' => optional($d->product)->sizeOrWeight,
                        'shortName' => optional($d->product)->shortName,
                        'childCategory' => [
                            'id'   => optional(optional($d->product)->childCategory)->id,
                            'name' => optional(optional($d->product)->childCategory)->childCategoryName,
                        ],
                    ],
                    'note'          => $d->note,
                ];
            })->values();

            $result[] = [
                'saleId'            => $sid,
                'lastInvoiceDate'   => $grp->last_invoice_date,
                'deliveriesCount'   => (int)$grp->deliveries_count,
                'deliveries'        => $combined,
                'mainDelivery'      => $main ? $rowToPayload($main) : null,
                'subDeliveries'     => $subs->map($rowToPayload)->values(),
                'saleDetails'       => $saleDetails,
            ];
        }

        return response()->json([
            'message' => 'Success!',
            'data'    => $result,
            'meta'    => [
                'current_page' => $groupPage->currentPage(),
                'last_page'    => $groupPage->lastPage(),
                'per_page'     => $groupPage->perPage(),
                'total'        => $groupPage->total(),
                'filters'      => [
                    'dealerId' => $dealerId ?: null,
                    'saleId'   => $saleIdF ?: null,
                    'status'   => $statusIn,
                    'startDate'=> $startDate,
                    'endDate'  => $endDate,
                    'routeId'  => $routeIds,
                    'pId'      => $pIdF,
                    'childCategoryId' => $ccIdF,
                    'search'   => $search,
                ],
            ],
        ]);
    }

    public function store(DeliveryRequest $request)
    {
        try {

            DB::beginTransaction();

            $delivery = new DeliveryInfo();
            $delivery->dealerId = $request->dealerId;
            $delivery->sectorId = $request->sectorId;
            $delivery->saleId = $request->saleId;
            $delivery->routeId = $request->routeId;
            $delivery->driverId = $request->driverId;
            $delivery->helperId = $request->helperId;
            $delivery->invoiceDate = $request->invoiceDate;
            $delivery->deliveryDate = $request->deliveryDate;
            $delivery->isOurEmployee = $request->isOurEmployee;
            $delivery->vehicleId = $request->vehicleId;
            $delivery->outSideVehicleInfo = $request->outSideVehicleInfo;
            $delivery->distanceInfo = json_encode($request->distanceInfo);
            $delivery->outDriverInfo = json_encode($request->outDriverInfo);
            $delivery->isOutDriver = $request->isOutDriver;
            $delivery->receiverType = $request->receiverType;
            $delivery->recName = $request->recName;
            $delivery->recPhone = $request->recPhone;
            $delivery->dAddress = $request->dAddress;
            $delivery->note = $request->note;
            $delivery->dOrderId = $request->dOrderId;
            $delivery->crBy = auth()->id();
            $delivery->deliveryBy = auth()->id();
            $delivery->status = 'pending';

            $delivery->save();

            //dd($delivery);


            // Detail input START
            $deliveryId = $delivery->id;

            foreach ($request->input('delivery_details', []) as $detail) {
              $pId = $detail['pId'];
              $invoiceName = $detail['invoiceName'];
              $batchNo = $detail['batchNo'];
              $sQty = $detail['sQty'];
              $recQty = $detail['recQty'];
              $dQty = $detail['dQty'];
              $note = $detail['note'];

              $rdDetail = new DeliveryDetail();
              $rdDetail->deliveryId = $deliveryId;
              $rdDetail->pId = $pId;
              $rdDetail->invoiceName = $invoiceName;
              $rdDetail->batchNo = $batchNo;
              $rdDetail->sQty = $sQty;
              $rdDetail->recQty = $recQty;
              $rdDetail->dQty = $dQty;
              $rdDetail->note = $note;
              $rdDetail->save();
            }
            // Detail input END
            DB::commit();

            return response()->json([
              'message' => 'Delivery Info created successfully',
              'data' => new DeliveryInfoResource($delivery),
            ], 200);
          } catch (\Exception $e) {
            // Handle the exception here
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
          }
    }


    public function show($id)
    {
        $delivery = DeliveryInfo::find($id);
        if (!$delivery) {
          return response()->json(['message' => 'Delivery Info not found'], 404);
        }
        return new DeliveryInfoResource($delivery);
    }
    public function getDeliveries($saleId)
    {
       $deliveries = DeliveryInfo::where('saleId', $saleId)
        ->with(['deliveryDetails.product'])
        ->orderBy('deliveryDate')
        ->orderBy('id')
        ->get();

    if ($deliveries->isEmpty()) {
        return response()->json(['message' => 'Delivery Info not found'], 404);
    }

    return DeliveryInfoResource::collection($deliveries);
}
  public function getDeliveries000($saleId)
{
    $saleId = (int) $saleId;

    $rows = DeliveryInfo::query()
        ->where('saleId', $saleId)
        ->select([
            'id','saleId','dealerId','sectorId','routeId','driverId','helperId',
            'invoiceDate','deliveryDate','receiverType','recName','recPhone','dAddress','note'
        ])
        ->with([
            'dealer:id,tradeName,dealerCode',
            'sector:id,name',
            'driver:id,name',
            'helper:id,name',
            'deliveryDetails' => function ($q) {
                $q->select('id','deliveryId','pId','invoiceName','batchNo','sQty','dQty','recQty','note')
                  ->with(['product:id,name']); // optional if you have products
            },
        ])
        ->withCount('deliveryDetails')
        ->withSum('deliveryDetails as delivery_details_sum_sQty', 'sQty')
        ->withSum('deliveryDetails as delivery_details_sum_dQty', 'dQty')
        ->withSum('deliveryDetails as delivery_details_sum_recQty', 'recQty')
        ->orderBy('deliveryDate')
        ->orderBy('id')
        ->get();

    if ($rows->isEmpty()) {
        return response()->json(['message' => 'No deliveries found for this saleId'], 404);
    }

    // Split main vs sub based on your receiverType
    [$main, $sub] = $rows->partition(fn ($r) => $r->receiverType === 'main');

    return response()->json([
        'message' => 'Deliveries for saleId '.$saleId,
        'data' => [
            'saleId'         => $saleId,
            'mainDeliveries' => DeliveryInfoResource::collection($main->values()),
            'subDeliveries'  => DeliveryInfoResource::collection($sub->values()),
            'totals' => [
                'deliveries' => $rows->count(),
                'lines'      => (int)  $rows->sum('delivery_details_count'),
                'sQty'       => (float) $rows->sum('delivery_details_sum_sQty'),
                'dQty'       => (float) $rows->sum('delivery_details_sum_dQty'),
                'recQty'     => (float) $rows->sum('delivery_details_sum_recQty'),
            ],
        ],
    ]);
}
    public function update(DeliveryRequest $request, string $id)
    {
        try {
            $delivery = DeliveryInfo::find($id);

            if (!$delivery) {
              return response()->json(['message' => 'Delivery Info not found.'], 404);
            }

            // Update the main Delivery fields
            $delivery->dealerId = $request->dealerId;
            $delivery->sectorId = $request->sectorId;
            $delivery->saleId = $request->saleId;
            $delivery->routeId = $request->routeId;
            $delivery->driverId = $request->driverId;
            $delivery->helperId = $request->helperId;
            $delivery->invoiceDate = $request->invoiceDate;
            $delivery->deliveryDate = $request->deliveryDate;
            $delivery->isOurEmployee = $request->isOurEmployee;
            $delivery->vehicleId = $request->vehicleId;
            $delivery->outSideVehicleInfo = $request->outSideVehicleInfo;
            $delivery->distanceInfo = json_encode($request->distanceInfo);
            $delivery->outDriverInfo = json_encode($request->outDriverInfo);
            $delivery->isOutDriver = $request->isOutDriver;
            $delivery->receiverType = $request->receiverType;
            $delivery->recName = $request->recName;
            $delivery->recPhone = $request->recPhone;
            $delivery->dAddress = $request->dAddress;
            $delivery->note = $request->note;
            $delivery->dOrderId = $request->dOrderId;
            $delivery->status = 'pending';

            $delivery->update();

            // Update DeliveryDetails
            $upDetailIds = $delivery->deliveryDetails()->pluck('id')->toArray();

            foreach ($request->input('delivery_details', []) as $detail) {
              if (isset($detail['id']) && in_array($detail['id'], $upDetailIds)) {

                $rdDetail = DeliveryDetail::find($detail['id']);
                $rdDetail->pId = $detail['pId'];
                $rdDetail->invoiceName = $detail['invoiceName'];
                $rdDetail->batchNo = $detail['batchNo'];
                $rdDetail->sQty = $detail['sQty'];
                $rdDetail->recQty = $detail['recQty'];
                $rdDetail->dQty = $detail['dQty'];
                $rdDetail->note = $detail['note'];
                $rdDetail->save();

                // Remove updated detail ID from the list of existing IDs
                $upDetailIds = array_diff($upDetailIds, [$rdDetail->id]);
              } else {
                // Create new detail if not exists
                $rdDetail = new DeliveryDetail();
                $rdDetail->deliveryId = $delivery->id;
                $rdDetail->pId = $detail['pId'];
                $rdDetail->invoiceName = $detail['invoiceName'];
                $rdDetail->batchNo = $detail['batchNo'];
                $rdDetail->sQty = $detail['sQty'];
                $rdDetail->recQty = $detail['recQty'];
                $rdDetail->dQty = $detail['dQty'];
                $rdDetail->note = $detail['note'];
                $rdDetail->save();
              }
            }

            // Delete removed details
            DeliveryDetail::whereIn('id', $upDetailIds)->delete();

            return response()->json([
              'message' => 'Delivery Info updated successfully',
              'data' => new DeliveryInfoResource($delivery),
            ], 200);
          } catch (\Exception $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
          }
    }

    public function statusUpdate(Request $request, $id)
    {
      $delivery = DeliveryInfo::find($id);
      $delivery->status = $request->status;

      $delivery->update();
      return response()->json([
        'message' => 'Delivery Info Status change successfully',
      ], 200);
    }

    public function destroy($id)
    {
        $delivery = DeliveryInfo::find($id);
        if (!$delivery) {
          return response()->json(['message' => 'Delivery not found'], 404);
        }
        $delivery->delete();
        return response()->json([
          'message' => 'Delivery deleted successfully',
        ], 200);
    }

    public function routesaleQty(Request $request)
{
    $validated = $request->validate([
        'routeId'           => 'nullable',               // int or array
        'startDate'         => 'nullable|date',
        'endDate'           => 'nullable|date|after_or_equal:startDate',
        'pId'               => 'nullable|integer',
        'status'            => 'nullable|string|in:pending,approved,delivered,cancelled',
        'onlyWithDelivered' => 'nullable|boolean',       // NEW: optional filter
    ]);

    $today = today()->toDateString();
    $start = isset($validated['startDate']) ? $validated['startDate'] : null;
    $end   = isset($validated['endDate'])   ? $validated['endDate']   : null;

    // normalize route filter (supports scalar or array)
    $routeFilter = isset($validated['routeId']) ? $validated['routeId'] : null;
    $routeIds = [];
    if (is_array($routeFilter)) {
        foreach ($routeFilter as $v) if (is_numeric($v)) $routeIds[] = (int)$v;
    } elseif (is_numeric($routeFilter)) {
        $routeIds[] = (int)$routeFilter;
    }

    $q = DB::table('delivery_infos as di')
        ->leftJoin('delivery_details as dd', 'dd.deliveryId', '=', 'di.id')  // LEFT JOIN so empty details still show
        ->leftJoin('routes as r', 'r.id', '=', 'di.routeId')

        // --- Date filter: default = TODAY ---
        ->when(!$start && !$end, function ($qq) use ($today) {
            $qq->where('di.invoiceDate', '=', $today);
        })
        ->when($start && $end, function ($qq) use ($start, $end) {
            $qq->whereBetween('di.invoiceDate', [$start, $end]);
        })
        ->when($start && !$end, function ($qq) use ($start) {
            $qq->where('di.invoiceDate', '=', $start);
        })
        ->when(!$start && $end, function ($qq) use ($end) {
            $qq->where('di.invoiceDate', '=', $end);
        })

        // other filters
        ->when(!empty($routeIds), function ($qq) use ($routeIds) {
            $qq->whereIn('di.routeId', $routeIds);
        })
        ->when(!empty($validated['status']), function ($qq) use ($validated) {
            $qq->where('di.status', $validated['status']);
        })
        ->when(!empty($validated['pId']), function ($qq) use ($validated) {
            $qq->where('dd.pId', $validated['pId']);
        })

        // NULL-safe sums + pending
        ->selectRaw('
            di."routeId"                                        as "routeId",
            COALESCE(r."name", \'\')                            as "routeName",
            r."sourceLocation"                                  as "sourceLocation",
            r."destinationLocation"                             as "destinationLocation",
            r."estimatedDistanceKm"                             as "estimatedDistanceKm",
            r."estimatedTimeMinutes"                            as "estimatedTimeMinutes",
            r."routeType"                                       as "routeType",

            COALESCE(SUM(COALESCE(dd."sQty",  0)), 0)           as "totalSaleQty",
            COALESCE(SUM(COALESCE(dd."recQty",0)), 0)           as "totalReceivedQty",
            COALESCE(SUM(COALESCE(dd."dQty",  0)), 0)           as "totalDeliveryQty",

            (COALESCE(SUM(COALESCE(dd."sQty",0)),0)
             - COALESCE(SUM(COALESCE(dd."dQty",0)),0))          as "pendingQty",

            COUNT(DISTINCT di."id")                             as "deliveriesCount"
        ')
        ->groupBy(DB::raw('
            di."routeId", r."name", r."sourceLocation", r."destinationLocation",
            r."estimatedDistanceKm", r."estimatedTimeMinutes", r."routeType"
        '))
        ->orderByDesc('totalDeliveryQty');

    // Optional: only show routes that actually delivered something
    if (!empty($validated['onlyWithDelivered']) && $validated['onlyWithDelivered']) {
        $q->havingRaw('SUM(COALESCE(dd."dQty",0)) > 0');
    }

    $rows = $q->get();

    return response()->json([
        'message' => 'Success!',
        'data'    => $rows,
        'meta'    => [
            'dateMode' => (!$start && !$end) ? 'today' : 'custom',
            'from'     => $start ?? $today,
            'to'       => $end   ?? $today,
            'routeIds' => $routeIds,
            'count'    => $rows->count(),
        ],
    ]);
    }


    public function getFilteredDeliveries(Request $request)
    {
        $sectorId = $request->input('sectorId');
        $routeId = $request->input('routeId');
        $invoiceDate = $request->input('invoiceDate');

        if (is_null($sectorId) && is_null($routeId) && is_null($invoiceDate)) {
            return response()->json([
                'success' => true,
                'data' => []
            ]);
        }

        $rawData = DB::table('delivery_infos as di')
            ->join('dealers as d', 'di.dealerId', '=', 'd.id')
            ->join('sectors as s', 'di.sectorId', '=', 's.id')
            ->join('routes as r', 'di.routeId', '=', 'r.id')
            ->leftJoin('vehicles as v', 'di.vehicleId', '=', 'v.id')
            ->leftJoin('drivers as dr', 'di.driverId', '=', 'dr.id')
            ->leftJoin('chicks_sales as cs', 'di.saleId', '=', 'cs.id')
            ->join('delivery_details as dd', 'di.id', '=', 'dd.deliveryId')
            ->leftJoin('products as p', 'dd.pId', '=', 'p.id')
            // ->where('di.status', 'approved')
            ->whereIn('di.status', ['approved', 'pending'])
            ->when($sectorId, fn($q) => $q->where('di.sectorId', $sectorId))
            ->when($routeId, fn($q) => $q->where('di.routeId', $routeId))
            ->when($invoiceDate, fn($q) => $q->whereDate('di.invoiceDate', $invoiceDate))
            ->select(
                'di.id as deliveryId',
                'di.invoiceDate',
                'di.deliveryDate',
                'di.status',
                'di.recName',
                'di.recPhone',
                'di.receiverType',
                'di.dAddress',
                'di.driverId',
                'di.helperId',
                'di.vehicleId',
                'di.outSideVehicleInfo',
                'di.note as deliveryNote',
                'di.isOutDriver',
                'di.outDriverInfo',
                'di.dOrderId',

                'd.tradeName as dealerName',
                'd.dealerCode',
                'd.contactPerson as dealerContact',
                'd.phone as dealerPhone',

                's.name as sectorName',
                's.description as sectorDescription',

                'r.name as routeName',

                'v.vehicleNo',

                'dr.name as driverName',

                'cs.chicksId',
                'cs.note as saleNote',

                'dd.id as detailId',
                'dd.invoiceName',
                'dd.batchNo',
                'dd.sQty',
                'dd.recQty',
                'dd.dQty',
                'dd.note as detailNote',

                'p.productName',
                'p.shortName',
                'p.sizeOrWeight'
            )
            ->orderBy('di.invoiceDate', 'desc')
            ->get();

        // Group by deliveryId
        $grouped = [];
        foreach ($rawData as $row) {
            $deliveryId = $row->deliveryId;

            if (!isset($grouped[$deliveryId])) {
                $grouped[$deliveryId] = [
                    'deliveryId' => $row->deliveryId,
                    'invoiceDate' => $row->invoiceDate,
                    'deliveryDate' => $row->deliveryDate,
                    'status' => $row->status,
                    'recName' => $row->recName,
                    'recPhone' => $row->recPhone,
                    'receiverType' => $row->receiverType,
                    'dAddress' => $row->dAddress,
                    'driverId' => $row->driverId,
                    'helperId' => $row->helperId,
                    'vehicleId' => $row->vehicleId,
                    'outSideVehicleInfo' => $row->outSideVehicleInfo,
                    'deliveryNote' => $row->deliveryNote,
                    'dOrderId' => $row->dOrderId,
                    'isOutDriver' => (bool) $row->isOutDriver,           // <-- add this
                    'outDriverInfo' => $row->outDriverInfo
                        ? json_decode($row->outDriverInfo, true)
                        : ['name' => '', 'phone' => '', 'address' => ''], // <-- add this
                    'dealerName' => $row->dealerName,
                    'dealerCode' => $row->dealerCode,
                    'dealerContact' => $row->dealerContact,
                    'dealerPhone' => $row->dealerPhone,
                    'sectorName' => $row->sectorName,
                    'sectorDescription' => $row->sectorDescription,
                    'routeName' => $row->routeName,
                    'driverName' => $row->driverName,
                    'chicksId' => $row->chicksId,
                    'vehicleNo' => $row->vehicleNo,
                    'saleNote' => $row->saleNote,
                    'deliveryDetails' => [],
                ];
            }

            $grouped[$deliveryId]['deliveryDetails'][] = [
                'detailId' => $row->detailId,
                'invoiceName' => $row->invoiceName,
                'batchNo' => $row->batchNo,
                'sQty' => $row->sQty,
                'recQty' => $row->recQty,
                'dQty' => $row->dQty,
                'detailNote' => $row->detailNote,
                'productName' => $row->productName,
                'shortName' => $row->shortName,
                'sizeOrWeight' => $row->sizeOrWeight,
            ];
        }

        return response()->json([
            'success' => true,
            'data' => array_values($grouped)
        ]);
    }


    public function updateDeliveryInfoBulk001(Request $request)
    {
    $validated = $request->validate([
        'items' => 'required|array|min:1',
        'items.*.deliveryId' => 'required|integer|exists:delivery_infos,id',
        'items.*.deliveryDate' => 'nullable|date',
        'items.*.isOurEmployee' => 'nullable|boolean',
        'items.*.isOutDriver' => 'nullable|boolean',
        'items.*.outDriverInfo' => 'nullable|array',
        'items.*.note' => 'nullable|string',
        'items.*.driverId' => 'nullable|integer',
        'items.*.helperId' => 'nullable|integer',
    ]);

    $items = $validated['items'];

    DB::beginTransaction();
    try {
        $updated = 0;
        $failed = [];

        foreach ($items as $row) {
            try {
                $updateData = [
                    'deliveryDate' => $row['deliveryDate'] ?? null,
                    'note' => $row['note'] ?? null,
                ];

                $isOurEmployee = (bool)($row['isOurEmployee'] ?? false);
                $isOutDriver = (bool)($row['isOutDriver'] ?? false);

                if ($isOutDriver) {
                    $updateData['driverId'] = null;
                    $updateData['helperId'] = null;
                    $updateData['outDriverInfo'] = !empty($row['outDriverInfo'])
                        ? json_encode($row['outDriverInfo'])
                        : null;
                } elseif ($isOurEmployee) {
                    $empId = $row['driverId'] ?? null; // Employee ID from the request payload
                    $updateData['driverId'] = $empId;
                    $updateData['helperId'] = $empId;
                    $updateData['outDriverInfo'] = null;
                } else {
                    if (array_key_exists('driverId', $row)) $updateData['driverId'] = $row['driverId'];
                    if (array_key_exists('helperId', $row)) $updateData['helperId'] = $row['helperId'];
                    $updateData['outDriverInfo'] = !empty($row['outDriverInfo'])
                        ? json_encode($row['outDriverInfo'])
                        : null;
                }

                DB::table('delivery_infos')
                    ->where('id', $row['deliveryId'])
                    ->update($updateData);

                $updated++;
            } catch (\Throwable $e) {
                $failed[] = ['deliveryId' => $row['deliveryId'], 'error' => $e->getMessage()];
            }
        }

        DB::commit();
        return response()->json([
            'success' => true,
            'updatedCount' => $updated,
            'failed' => $failed,
            'message' => 'Bulk delivery info update completed',
        ]);
    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Bulk update failed', 500);
    }
    }

    public function updateDeliveryInfoBulk(Request $request)
    {
    $validated = $request->validate([
        'items' => 'required|array|min:1',
        'items.*.deliveryId' => 'required|integer|exists:delivery_infos,id',
        'items.*.deliveryDate' => 'nullable|date',
        'items.*.isOurEmployee' => 'nullable|boolean',
        'items.*.isOutDriver' => 'nullable|boolean',
        'items.*.outDriverInfo' => 'nullable|array',
        'items.*.note' => 'nullable|string',
        'items.*.driverId' => 'nullable|integer',
        'items.*.helperId' => 'nullable|integer',
        'items.*.vehicleId' => 'nullable|integer|exists:vehicles,id',
        'items.*.outSideVehicleInfo' => 'nullable|string',
        'items.*.dOrderId' => 'nullable|integer',
    ]);

    $items = $validated['items'];

    // কন্ডিশনাল চেক: একসাথে true হবেনা
    foreach ($items as $index => $item) {
        if (!empty($item['isOurEmployee']) && !empty($item['isOutDriver'])) {
            return response()->json([
                'success' => false,
                'message' => "items.$index: isOurEmployee এবং isOutDriver একসাথে true হতে পারে না।",
            ], 422);
        }
    }


    DB::beginTransaction();
    try {
        $updated = 0;
        $failed = [];

        foreach ($items as $row) {
            try {
                $isOurEmployee = (bool)($row['isOurEmployee'] ?? false);
                $isOutDriver = (bool)($row['isOutDriver'] ?? false);
                $updateData = [
                    'deliveryDate' => $row['deliveryDate'] ?? null,
                    'note' => $row['note'] ?? null,
                    'vehicleId' => $row['vehicleId'] ?? null,
                    'outSideVehicleInfo' => $row['outSideVehicleInfo'] ?? null,
                    'isOurEmployee' => $isOurEmployee,
                    'isOutDriver' => $isOutDriver,
                    'dOrderId' => $row['dOrderId'] ?? null,
                ];

                // $isOurEmployee = (bool)($row['isOurEmployee'] ?? false);
                // $isOutDriver = (bool)($row['isOutDriver'] ?? false);

                if ($isOutDriver) {
                    $updateData['driverId'] = null;
                    $updateData['helperId'] = null;
                    $updateData['outDriverInfo'] = !empty($row['outDriverInfo'])
                        ? json_encode($row['outDriverInfo'])
                        : null;
                } elseif ($isOurEmployee) {
                    $updateData['driverId'] = $row['driverId'] ?? null;
                    $updateData['helperId'] = $row['helperId'] ?? null;
                    $updateData['outDriverInfo'] = null;
                } else {
                    if (array_key_exists('driverId', $row)) $updateData['driverId'] = $row['driverId'];
                    if (array_key_exists('helperId', $row)) $updateData['helperId'] = $row['helperId'];
                    $updateData['outDriverInfo'] = !empty($row['outDriverInfo'])
                        ? json_encode($row['outDriverInfo'])
                        : null;
                }

                DB::table('delivery_infos')
                    ->where('id', $row['deliveryId'])
                    ->update($updateData);

                $updated++;
            } catch (\Throwable $e) {
                $failed[] = ['deliveryId' => $row['deliveryId'], 'error' => $e->getMessage()];
            }
        }

        DB::commit();
        return response()->json([
            'success' => true,
            'updatedCount' => $updated,
            'failed' => $failed,
            'message' => 'Bulk delivery info update completed',
        ]);
    } catch (\Throwable $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'Bulk update failed', 500);
    }
    }


    // ------------------------------------------------------------------


    public function updateSingleOrMultiDeliveryold(Request $request)
    {
        $saleId = (int) ($request->input('saleId') ?? 0);
        $main   = $request->input('mainDelivery');
        $subs   = (array) $request->input('subDeliveries', []);

        $updated = [];
        $failed  = [];

        // helper: coerce route / routeId to int
        $getRouteId = function ($row) {
            if (isset($row['routeId']) && $row['routeId'] !== '' && $row['routeId'] !== null) {
                return (int) $row['routeId'];
            }
            if (isset($row['route']) && $row['route'] !== '' && $row['route'] !== null && is_numeric($row['route'])) {
                return (int) $row['route'];
            }
            return null;
        };

        // core sync logic for a single DeliveryInfo
        $syncDelivery = function (array $payload) use ($saleId, $getRouteId, &$updated, &$failed) {
            if (!isset($payload['id'])) {
                $failed[] = ['id' => null, 'error' => 'Missing delivery id'];
                return;
            }

            try {
                DB::transaction(function () use ($payload, $saleId, $getRouteId, &$updated) {
                    /** @var DeliveryInfo|null $delivery */
                    $delivery = DeliveryInfo::lockForUpdate()->find($payload['id']);
                    if (!$delivery) {
                        throw new \RuntimeException('Delivery not found');
                    }

                    // Top-level fields
                    $delivery->saleId = $saleId;
                    $routeId = $getRouteId($payload);
                    if ($routeId !== null) {
                        $delivery->routeId = $routeId;
                    }
                    if (array_key_exists('dealerId', $payload)) {
                        $delivery->dealerId = $payload['dealerId']; // may be null
                    }
                    // keep pending on edit (optional)
                    if (Schema::hasColumn($delivery->getTable(), 'status')) {
                        $delivery->status = 'pending';
                    }
                    $delivery->save();

                    // Build incoming details from products
                    $incoming = [];
                    foreach ((array) ($payload['products'] ?? []) as $p) {
                        $pId   = (int) ($p['productId'] ?? 0);
                        if ($pId <= 0) continue;

                        $batch = trim((string) ($p['batchNo'] ?? ''));
                        $key   = $pId . '|' . $batch;

                        // quantity → dQty (int)
                        $dQty = (int) round((float) ($p['quantity'] ?? 0));

                        $incoming[$key] = [
                            'pId'         => $pId,
                            'invoiceName' => $p['productname'] ?? null,
                            'batchNo'     => $batch !== '' ? $batch : null,
                            'dQty'        => $dQty,
                        ];
                    }

                    // Existing details
                    $existing = DeliveryDetail::where('deliveryId', $delivery->id)->get();
                    $existingByKey = [];
                    foreach ($existing as $row) {
                        $k = ((int) $row->pId) . '|' . (string) ($row->batchNo ?? '');
                        $existingByKey[$k] = $row;
                    }

                    // Upsert & collect keep ids
                    $keepIds = [];
                    foreach ($incoming as $k => $in) {
                        if (isset($existingByKey[$k])) {
                            $det = $existingByKey[$k];
                            $det->invoiceName = $in['invoiceName'];
                            $det->dQty        = $in['dQty'];  // keep sQty/recQty as-is
                            $det->save();
                            $keepIds[] = (int) $det->id;
                        } else {
                            $det = new DeliveryDetail();
                            $det->deliveryId  = $delivery->id;
                            $det->pId         = $in['pId'];
                            $det->invoiceName = $in['invoiceName'];
                            $det->batchNo     = $in['batchNo'];
                            $det->sQty        = 0;
                            $det->recQty      = 0;
                            $det->dQty        = $in['dQty'];
                            $det->note        = null;
                            $det->save();
                            $keepIds[] = (int) $det->id;
                        }
                    }

                    // Delete details not present anymore
                    if (count($keepIds)) {
                        DeliveryDetail::where('deliveryId', $delivery->id)
                            ->whereNotIn('id', $keepIds)
                            ->delete();
                    } else {
                        // if no products were sent, clear all details
                        DeliveryDetail::where('deliveryId', $delivery->id)->delete();
                    }

                    $updated[] = (int) $delivery->id;
                });
            } catch (\Throwable $e) {
                $failed[] = ['id' => $payload['id'] ?? null, 'error' => $e->getMessage()];
            }
        };

        // mainDelivery (optional)
        if (is_array($main) && !empty($main)) {
            $syncDelivery($main);
        }

        // subDeliveries (optional)
        foreach ($subs as $sd) {
            if (is_array($sd)) {
                $syncDelivery($sd);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Delivery(ies) updated',
            'saleId'  => $saleId,
            'updatedDeliveryIds' => $updated,
            'failed'  => $failed,
        ], 200);
    }

    public function updateSingleOrMultiDelivery(Request $request)
{
    $validated = $request->validate([
        'saleId'                  => 'required|integer',
        'isSubDeliveries'         => 'required|boolean', // true=split, false=merge
        'mainDelivery'            => 'required|array',
        'mainDelivery.id'         => 'required|integer|exists:delivery_infos,id',
        'mainDelivery.products'   => 'array',
        'subDeliveries'           => 'array',
        'subDeliveries.*.id'      => 'nullable|integer|exists:delivery_infos,id',
        'subDeliveries.*.products'=> 'array',
    ]);

    $saleId = (int)$validated['saleId'];
    $isSplit = (bool)$validated['isSubDeliveries'];
    $main = $validated['mainDelivery'];
    $subs = (array)($validated['subDeliveries'] ?? []);

    $getRouteId = function ($row) {
        if (isset($row['routeId']) && $row['routeId'] !== '' && $row['routeId'] !== null) return (int)$row['routeId'];
        if (isset($row['route']) && $row['route'] !== '' && $row['route'] !== null && is_numeric($row['route'])) return (int)$row['route'];
        return null;
    };

    // Normalize to keyed map: k = pId|batch
    $norm = function (array $products) {
        $m = [];
        foreach ($products as $p) {
            $pId = (int)($p['productId'] ?? 0);
            if ($pId <= 0) continue;
            $batch = trim((string)($p['batchNo'] ?? ''));
            $k = $pId.'|'.$batch;
            $m[$k] = [
                'pId'         => $pId,
                'invoiceName' => $p['productname'] ?? null,
                'batchNo'     => $batch !== '' ? $batch : null,
                'dQty'        => (int)round((float)($p['quantity'] ?? 0)),
                // optional incoming sQty/recQty if ever provided from UI
                'sQty'        => (int)round((float)($p['sQty'] ?? 0)),
                'recQty'      => (int)round((float)($p['recQty'] ?? 0)),
            ];
        }
        return $m;
    };

    // Load existing details into keyed map with sQty/recQty/dQty
    $loadDetails = function (int $deliveryId) {
        $rows = DeliveryDetail::where('deliveryId', $deliveryId)->get();
        $m = [];
        foreach ($rows as $r) {
            $k = ((int)$r->pId).'|'.(string)($r->batchNo ?? '');
            $m[$k] = [
                'pId' => (int)$r->pId,
                'invoiceName' => $r->invoiceName,
                'batchNo' => $r->batchNo,
                'dQty' => (int)$r->dQty,
                'sQty' => (int)$r->sQty,
                'recQty' => (int)$r->recQty,
                'id' => (int)$r->id,
            ];
        }
        return $m;
    };

    // Upsert details from normalized array (values), respecting provided sQty/recQty when present
    $upsertDetails = function (int $deliveryId, array $values) {
        $existing = DeliveryDetail::where('deliveryId', $deliveryId)->get()->keyBy(function($r){
            return ((int)$r->pId).'|'.(string)($r->batchNo ?? '');
        });

        $keep = [];
        foreach ($values as $in) {
            $k = $in['pId'].'|'.(string)($in['batchNo'] ?? '');
            if (isset($existing[$k])) {
                $det = $existing[$k];
                $det->invoiceName = $in['invoiceName'];
                // if sQty/recQty given, use; else keep old
                $s = array_key_exists('sQty', $in) ? (int)$in['sQty'] : (int)$det->sQty;
                $r = array_key_exists('recQty',$in) ? (int)$in['recQty'] : (int)$det->recQty;
                $d = (int)$in['dQty'];
                // clamp
                if ($s > $d) $s = $d;
                if ($r > $d) $r = $d;
                $det->sQty = $s;
                $det->recQty = $r;
                $det->dQty = $d;
                $det->save();
                $keep[] = (int)$det->id;
            } else {
                $det = new DeliveryDetail();
                $det->deliveryId = $deliveryId;
                $det->pId = $in['pId'];
                $det->invoiceName = $in['invoiceName'];
                $det->batchNo = $in['batchNo'];
                $d = (int)$in['dQty'];
                $s = (int)($in['sQty'] ?? 0);
                $r = (int)($in['recQty'] ?? 0);
                if ($s > $d) $s = $d;
                if ($r > $d) $r = $d;
                $det->sQty = $s;
                $det->recQty = $r;
                $det->dQty = $d;
                $det->note = null;
                $det->save();
                $keep[] = (int)$det->id;
            }
        }
        if ($keep) {
            DeliveryDetail::where('deliveryId', $deliveryId)->whereNotIn('id', $keep)->delete();
        } else {
            DeliveryDetail::where('deliveryId', $deliveryId)->delete();
        }
    };

    $ensureSub = function (array $row, array $defaults) use ($getRouteId, $saleId) {
        $routeId = $getRouteId($row) ?? $defaults['routeId'] ?? null;
        $d = !empty($row['id'])
            ? DeliveryInfo::lockForUpdate()->findOrFail((int)$row['id'])
            : new DeliveryInfo();

        $d->saleId = $saleId;
        $d->dealerId = $row['dealerId'] ?? ($defaults['dealerId'] ?? null);
        $d->sectorId = $row['sectorId'] ?? ($defaults['sectorId'] ?? null);
        $d->invoiceDate = $row['invoiceDate'] ?? ($defaults['invoiceDate'] ?? null);
        $d->deliveryDate= $row['deliveryDate']?? ($defaults['deliveryDate']?? null);
        if ($routeId !== null) $d->routeId = $routeId;

        // receiver info for subs
        if (isset($row['name']))    $d->recName  = $row['name'];
        if (isset($row['phone']))   $d->recPhone = $row['phone'];
        if (isset($row['address'])) $d->dAddress = $row['address'];
        if (Schema::hasColumn($d->getTable(), 'receiverType')) $d->receiverType = $row['receiverType'] ?? 'sub';

        if (Schema::hasColumn($d->getTable(), 'status')) $d->status = 'pending';
        $d->save();
        return $d;
    };

    $updatedIds = [];
    $deletedIds = [];
    $failed = [];

    try {
        DB::transaction(function () use (
            $saleId,$isSplit,$main,$subs,$getRouteId,$norm,$loadDetails,$upsertDetails,$ensureSub,
            &$updatedIds,&$deletedIds
        ) {
            /** @var DeliveryInfo $mainInfo */
            $mainInfo = DeliveryInfo::lockForUpdate()->findOrFail((int)$main['id']);

            // Defaults from main for creating subs
            $defaults = [
                'dealerId'     => $mainInfo->dealerId,
                'sectorId'     => $mainInfo->sectorId,
                'invoiceDate'  => $mainInfo->invoiceDate,
                'deliveryDate' => $mainInfo->deliveryDate,
                'routeId'      => $getRouteId($main) ?? $mainInfo->routeId,
            ];

            // Current DB values for main (for split)
            $mainDB = $loadDetails((int)$mainInfo->id);         // sQty/recQty/dQty as stored
            $mainIn = $norm((array)($main['products'] ?? []));  // incoming editor totals

            if ($isSplit) {
                // ---------- SINGLE -> MULTI (SPLIT) ----------
                // 1) write/update subs
                $sumSub = [];
                foreach ($subs as $sd) {
                    if (!is_array($sd)) continue;
                    $subInfo = $ensureSub($sd, $defaults);
                    $upsertDetails($subInfo->id, array_values($norm((array)($sd['products'] ?? []))));
                    $updatedIds[] = (int)$subInfo->id;

                    foreach ($norm((array)($sd['products'] ?? [])) as $k => $r) {
                        $sumSub[$k] = ($sumSub[$k] ?? 0) + (int)$r['dQty'];
                    }
                }

                // 2) new main = incoming main totals - sum(sub), clamp >=0
                $newMain = [];
                foreach ($mainIn as $k => $r) {
                    $remain = (int)$r['dQty'] - (int)($sumSub[$k] ?? 0);
                    if ($remain < 0) $remain = 0;

                    // carry over sQty/recQty from DB (clamp to new dQty)
                    $old = $mainDB[$k] ?? ['sQty'=>0,'recQty'=>0];
                    $r['dQty'] = $remain;
                    $r['sQty'] = min($old['sQty'] ?? 0, $remain);
                    $r['recQty'] = min($old['recQty'] ?? 0, $remain);
                    $newMain[$k] = $r;
                }

                if (Schema::hasColumn($mainInfo->getTable(), 'status')) $mainInfo->status = 'pending';
                $mainInfo->saleId = $saleId;
                $mr = $getRouteId($main);
                if ($mr !== null) $mainInfo->routeId = $mr;
                $mainInfo->save();

                $upsertDetails((int)$mainInfo->id, array_values($newMain));
                $updatedIds[] = (int)$mainInfo->id;
            } else {
                // ---------- MULTI -> SINGLE (MERGE) ----------
                // Start from current main DB row totals (so we don't lose progress)
                $totals = [];

                // seed with CURRENT MAIN DB (not only incoming UI)
                foreach ($mainDB as $k => $r) {
                    $totals[$k] = [
                        'pId' => $r['pId'],
                        'invoiceName' => $r['invoiceName'],
                        'batchNo' => $r['batchNo'],
                        'dQty' => (int)$r['dQty'],
                        'sQty' => (int)$r['sQty'],
                        'recQty' => (int)$r['recQty'],
                    ];
                }
                // add incoming editor changes for main (optional)
                foreach ($norm((array)($main['products'] ?? [])) as $k => $r) {
                    if (!isset($totals[$k])) {
                        $totals[$k] = ['pId'=>$r['pId'],'invoiceName'=>$r['invoiceName'],'batchNo'=>$r['batchNo'],'dQty'=>0,'sQty'=>0,'recQty'=>0];
                    }
                    $totals[$k]['dQty']  += (int)$r['dQty'];
                    $totals[$k]['sQty']  += (int)$r['sQty'];
                    $totals[$k]['recQty']+= (int)$r['recQty'];
                }

                // fold in ALL subs (current DB + incoming payload)
                $subIds = [];
                foreach ($subs as $sd) {
                    if (!is_array($sd)) continue;
                    if (!empty($sd['id'])) $subIds[] = (int)$sd['id'];

                    // Load DB details for each sub (ensures we include progress already recorded)
                    if (!empty($sd['id'])) {
                        foreach ($loadDetails((int)$sd['id']) as $k => $r) {
                            if (!isset($totals[$k])) {
                                $totals[$k] = ['pId'=>$r['pId'],'invoiceName'=>$r['invoiceName'],'batchNo'=>$r['batchNo'],'dQty'=>0,'sQty'=>0,'recQty'=>0];
                            }
                            $totals[$k]['dQty']  += (int)$r['dQty'];
                            $totals[$k]['sQty']  += (int)$r['sQty'];
                            $totals[$k]['recQty']+= (int)$r['recQty'];
                        }
                    }

                    // Also merge any changed products coming from UI for that sub
                    foreach ($norm((array)($sd['products'] ?? [])) as $k => $r) {
                        if (!isset($totals[$k])) {
                            $totals[$k] = ['pId'=>$r['pId'],'invoiceName'=>$r['invoiceName'],'batchNo'=>$r['batchNo'],'dQty'=>0,'sQty'=>0,'recQty'=>0];
                        }
                        $totals[$k]['dQty']  += (int)$r['dQty'];
                        $totals[$k]['sQty']  += (int)$r['sQty'];
                        $totals[$k]['recQty']+= (int)$r['recQty'];
                    }
                }

                // clamp sQty/recQty ≤ dQty
                foreach ($totals as &$t) {
                    if ($t['sQty'] > $t['dQty'])  $t['sQty']  = $t['dQty'];
                    if ($t['recQty'] > $t['dQty'])$t['recQty']= $t['dQty'];
                } unset($t);

                if (Schema::hasColumn($mainInfo->getTable(), 'status')) $mainInfo->status = 'pending';
                $mainInfo->saleId = $saleId;
                $mr = $getRouteId($main);
                if ($mr !== null) $mainInfo->routeId = $mr;
                // receiverType back to "dealer/main"
                if (Schema::hasColumn($mainInfo->getTable(), 'receiverType')) $mainInfo->receiverType = 'main';
                $mainInfo->save();

                $upsertDetails((int)$mainInfo->id, array_values($totals));
                $updatedIds[] = (int)$mainInfo->id;

                // delete subs (soft delete) & their details
                if ($subIds) {
                    DeliveryDetail::whereIn('deliveryId', $subIds)->delete();
                    DeliveryInfo::whereIn('id', $subIds)->delete(); // uses SoftDeletes
                    $deletedIds = $subIds;
                }
            }
        });
    } catch (\Throwable $e) {
        $failed[] = ['id' => $main['id'] ?? null, 'error' => $e->getMessage()];
        return response()->json([
            'success' => false,
            'message' => 'Failed to update deliveries',
            'failed'  => $failed,
        ], 422);
    }

    return response()->json([
        'success' => true,
        'message' => $isSplit ? 'Split to sub-deliveries completed' : 'Merged to single delivery completed',
        'saleId'  => $saleId,
        'updatedDeliveryIds' => $updatedIds,
        'deletedSubDeliveryIds' => $deletedIds,
    ], 200);
}

public function multiStatusUpdate(Request $request)
{
    $request->validate([
        'ids'    => ['required','array','min:1'],
        'ids.*'  => ['integer'],
        'status' => ['required','string','in:pending,approved,declined'],
    ]);

    $ids = collect($request->ids)->unique()->values();

    $foundIds = DeliveryInfo::whereIn('id', $ids)->pluck('id');

    $missing = $ids->diff($foundIds);

    if ($missing->isNotEmpty()) {
        return response()->json([
            'status'  => 'error',
            'message' => 'Some ids were not found.',
            'missing_ids' => $missing->values(),
        ], 422);
    }

    $updated = DeliveryInfo::whereIn('id', $foundIds)->update([
        'status' => $request->status,
        'appBy'  => auth()->id(),
    ]);

    return response()->json([
        'status'        => 'success',
        'message'       => 'Statuses updated successfully',
        'updated_count' => $updated,
        'status_set'    => $request->status,
        'ids'           => $foundIds,
    ], 200);
}

}
