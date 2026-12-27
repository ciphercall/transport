<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TVehicleRequest;
use App\Http\Resources\Transport\TVehicleResource;
use App\Models\TVehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\AccountLedgerName;
use App\Services\AddAccountLedgerService;
use App\Services\CacheService;
use Illuminate\Support\Facades\Storage;
use App\Models\TVehicleDocument;

class TVehicleController extends Controller
{
    protected $ledgerService;
    protected $cacheService;

    public function __construct()
    {
        // Optional: inject via service container if you have these services
        $this->ledgerService = app('App\\Services\\AddAccountLedgerService');
        $this->cacheService  = app('App\\Services\\CacheService');
    }
    // ✅ Index (with fast pagination & filters)

    public function index000(Request $r)
    {
        try {
            $q = TVehicle::query()
                ->select([
                    'id',
                    'tVehicleNo',
                    'companyId',
                    'vehicleTypeId',
                    'gpsDeviceId',
                    'vehicleModelId',
                    'vehicleSize',
                    'vehicleCc',
                    'purchaseDate',
                    'regNo',
                    'numberPlate',
                    'chassisNumber',
                    'engineNo',
                    'color',
                    'tyreSize',
                    'ownership',
                    'simNumber',
                    'bodyType',
                    'capacity',
                    'capacityUnit',
                    'fuelType',
                    'fuelTankCapacity',
                    'odometerUnit',
                    'currentOdometer',
                    'totalKm',
                    'totalExp',
                    'totalFuel',
                    'fuelTypeDetails',
                    'notes',
                    'crBy',
                    'appBy',
                    'status',
                    'created_at',
                ])
                ->with([
                    'company:id,nameEn',
                    'vehicleType:id,name',
                    'createdBy:id,name',
                    'approvedBy:id,name',
                ]);

            // ✅ 1) Primary key search
            if ($r->filled('id')) {
                $q->where('id', (int) $r->id);
            }

            // ✅ 2) VehicleNo exact
            if ($r->filled('tVehicleNo')) {
                $q->where('tVehicleNo', $r->tVehicleNo);
            }

            // ✅ 3) VehicleNo partial (optional)
            if ($r->filled('vehicleNoLike')) {
                $kw = trim($r->vehicleNoLike);
                $q->where('tVehicleNo', 'ILIKE', "%{$kw}%");
            }

            // ✅ Other searches you asked to add
            if ($r->filled('vehicleModelId')) {
                $q->where('vehicleModelId', (int) $r->vehicleModelId);
            }

            if ($r->filled('gpsDeviceId')) {
                $q->where('gpsDeviceId', $r->gpsDeviceId);
            }

            if ($r->filled('vehicleSize')) {
                $q->where('vehicleSize', $r->vehicleSize);
            }

            // ✅ fuelType JSONB filter: fuelType[]=diesel&fuelType[]=cng
            if ($r->filled('fuelType')) {
                $fuelTypes = is_array($r->fuelType) ? $r->fuelType : [$r->fuelType];
                $fuelTypes = array_values(array_filter($fuelTypes, fn($v) => $v !== '' && $v !== null));

                if (count($fuelTypes)) {
                    $q->where(function ($qq) use ($fuelTypes) {
                        foreach ($fuelTypes as $type) {
                            $qq->orWhereJsonContains('fuelType', $type);
                        }
                    });
                }
            }

            if ($r->filled('ownership')) {
                $q->where('ownership', $r->ownership);
            }

            if ($r->filled('status')) {
                $q->where('status', $r->status);
            }

            // ✅ purchaseDate range
            if ($r->filled('purchaseDateFrom')) {
                $q->whereDate('purchaseDate', '>=', $r->purchaseDateFrom);
            }
            if ($r->filled('purchaseDateTo')) {
                $q->whereDate('purchaseDate', '<=', $r->purchaseDateTo);
            }

            // ✅ keyword search (ILIKE)
            if ($r->filled('keyword')) {
                $kw = trim($r->keyword);
                $q->where(function ($w) use ($kw) {
                    $w->where('regNo', 'ILIKE', "%{$kw}%")
                      ->orWhere('numberPlate', 'ILIKE', "%{$kw}%")
                      ->orWhere('tVehicleNo', 'ILIKE', "%{$kw}%")
                      ->orWhere('engineNo', 'ILIKE', "%{$kw}%")
                      ->orWhere('chassisNumber', 'ILIKE', "%{$kw}%");
                });
            }


            // ✅ Fast pagination
            $limit = (int) ($r->input('limit', 25));
            $limit = max(1, min($limit, 200));

            // by default fastest (no total count)
            $vehicles = $q->orderByDesc('id')->simplePaginate($limit);

            $items = $vehicles->getCollection();

$vehicleIds = $items
    ->pluck('id')
    ->filter()
    ->map(fn ($id) => (int) $id)
    ->values()
    ->all();

$summaryMap = $this->vehicleTripFinancialSummaryMap($vehicleIds);

$items->transform(function ($vehicle) use ($summaryMap) {
    $vehicle->setAttribute(
        'vehicleTripFinancialSummary',
        $summaryMap[$vehicle->id] ?? $this->defaultVehicleTripFinancialSummary()
    );

    return $vehicle;
});

return response()->json([
    'success' => true,
    'current_page' => $vehicles->currentPage(),
    'next_page_url' => $vehicles->nextPageUrl(),
    'data' => TVehicleResource::collection($items),
]);

        } catch (\Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    public function index(Request $r)
    {
        try {
            $q = TVehicle::query()
                ->select([
                    'id',
                    'tVehicleNo',
                    'companyId',
                    'vehicleTypeId',
                    'gpsDeviceId',
                    'vehicleModelId',
                    'vehicleSize',
                    'vehicleCc',
                    'purchaseDate',
                    'regNo',
                    'numberPlate',
                    'chassisNumber',
                    'engineNo',
                    'color',
                    'tyreSize',
                    'ownership',
                    'simNumber',
                    'bodyType',
                    'capacity',
                    'capacityUnit',
                    'fuelType',
                    'fuelTankCapacity',
                    'odometerUnit',
                    'currentOdometer',
                    'totalKm',
                    'totalExp',
                    'totalFuel',
                    'driverId',
                    'helperId',
                    'rent',
                    'fuelTypeDetails',
                    'notes',
                    'crBy',
                    'appBy',
                    'status',
                    'created_at',
                ])
                ->with([
                    'company:id,nameEn',
                    'driver:id,employeeId,employeeName',
                    'helper:id,employeeId,employeeName',
                    'vehicleType:id,name',
                    'createdBy:id,name',
                    'approvedBy:id,name',
                ]);

            // ✅ 1) Primary key search
            if ($r->filled('id')) {
                $q->where('id', (int) $r->id);
            }

            // ✅ 2) VehicleNo exact
            // if ($r->filled('tVehicleNo')) {
            //     $q->where('tVehicleNo', $r->tVehicleNo);
            // }
            // multi s
            if ($r->filled('tVehicleNo')) {
                $vehicleNos = is_array($r->tVehicleNo)
                    ? $r->tVehicleNo
                    : explode(',', $r->tVehicleNo);

                $vehicleNos = collect($vehicleNos)
                    ->map(fn ($no) => trim((string) $no))
                    ->filter(fn ($no) => $no !== '' && strtolower($no) !== 'all')
                    ->unique()
                    ->values()
                    ->all();

                if (!empty($vehicleNos)) {
                    $q->whereIn('tVehicleNo', $vehicleNos);
                }
            }

            // ✅ 3) VehicleNo partial (optional)
            if ($r->filled('vehicleNoLike')) {
                $kw = trim($r->vehicleNoLike);
                $q->where('tVehicleNo', 'ILIKE', "%{$kw}%");
            }

            // ✅ Other searches you asked to add
            if ($r->filled('vehicleModelId')) {
                $q->where('vehicleModelId', (int) $r->vehicleModelId);
            }

            if ($r->filled('gpsDeviceId')) {
                $q->where('gpsDeviceId', $r->gpsDeviceId);
            }

            if ($r->filled('vehicleSize')) {
                $q->where('vehicleSize', $r->vehicleSize);
            }

            // ✅ fuelType JSONB filter: fuelType[]=diesel&fuelType[]=cng
            if ($r->filled('fuelType')) {
                $fuelTypes = is_array($r->fuelType) ? $r->fuelType : [$r->fuelType];
                $fuelTypes = array_values(array_filter($fuelTypes, fn($v) => $v !== '' && $v !== null));

                if (count($fuelTypes)) {
                    $q->where(function ($qq) use ($fuelTypes) {
                        foreach ($fuelTypes as $type) {
                            $qq->orWhereJsonContains('fuelType', $type);
                        }
                    });
                }
            }

            if ($r->filled('ownership')) {
                $q->where('ownership', $r->ownership);
            }

            // ✅ purchaseDate range
            if ($r->filled('purchaseDateFrom')) {
                $q->whereDate('purchaseDate', '>=', $r->purchaseDateFrom);
            }
            if ($r->filled('purchaseDateTo')) {
                $q->whereDate('purchaseDate', '<=', $r->purchaseDateTo);
            }

            // ✅ keyword search (ILIKE)
            if ($r->filled('keyword')) {
                $kw = trim($r->keyword);
                $q->where(function ($w) use ($kw) {
                    $w->where('regNo', 'ILIKE', "%{$kw}%")
                      ->orWhere('numberPlate', 'ILIKE', "%{$kw}%")
                      ->orWhere('tVehicleNo', 'ILIKE', "%{$kw}%")
                      ->orWhere('engineNo', 'ILIKE', "%{$kw}%")
                      ->orWhere('chassisNumber', 'ILIKE', "%{$kw}%");
                });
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

            if ($r->filled('status')) {
                $q->where('status', $r->status);
            }

            // ✅ Fast pagination
            $limit = (int) ($r->input('limit', 25));
            $limit = max(1, min($limit, 200));

            // by default fastest (no total count)
            $vehicles = $q->orderByDesc('id')->simplePaginate($limit);

            $items = $vehicles->getCollection();

            $vehicleIds = $items
                ->pluck('id')
                ->filter()
                ->map(fn ($id) => (int) $id)
                ->values()
                ->all();

            $summaryMap = $this->vehicleTripFinancialSummaryMap($vehicleIds);

            $items->transform(function ($vehicle) use ($summaryMap) {
                $vehicle->setAttribute(
                    'vehicleTripFinancialSummary',
                    $summaryMap[$vehicle->id] ?? $this->defaultVehicleTripFinancialSummary()
                );

                return $vehicle;
            });

            return response()->json([
                'success' => true,
                'current_page' => $vehicles->currentPage(),
                'next_page_url' => $vehicles->nextPageUrl(),
                'data' => TVehicleResource::collection($items),
                 'totalStatus' => $totalStatus,

            ]);

        } catch (\Throwable $e) {
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }


    // ✅ Store
    public function store(Request $r)
{
    DB::beginTransaction();

    try {

        // ======================================================
        // 1️⃣ CREATE VEHICLE
        // ======================================================
        $vehicle = TVehicle::create([
            'tVehicleNo'         => $r->tVehicleNo,
            'companyId'          => $r->companyId,
            'vehicleTypeId'      => $r->vehicleTypeId,
            'gpsDeviceId'        => $r->gpsDeviceId,
            'vehicleModelId'     => $r->vehicleModelId,
            'vehicleSize'        => $r->vehicleSize,
            'vehicleCc'          => $r->vehicleCc,
            'purchaseDate'       => $r->purchaseDate,
            'regNo'              => $r->regNo,
            'numberPlate'        => $r->numberPlate,
            'chassisNumber'      => $r->chassisNumber,
            'engineNo'           => $r->engineNo,
            'color'              => $r->color,
            'tyreSize'           => $r->tyreSize,
            'ownership'          => $r->ownership,
            'simNumber'          => $r->simNumber,
            'bodyType'           => $r->bodyType,
            'capacity'           => $r->capacity,
            'capacityUnit'       => $r->capacityUnit,
            'fuelType'           => $r->fuelType,
            'fuelTankCapacity'   => $r->fuelTankCapacity,
            'odometerUnit'       => $r->odometerUnit,
            'currentOdometer'    => $r->currentOdometer,
            'totalKm'            => $r->totalKm ?? 0,
            'totalExp'           => $r->totalExp ?? 0,
            'totalFuel'          => $r->totalFuel ?? 0,
            'driverId'           => $r->driverId,
            'helperId'           => $r->helperId,
            'rent'               => $r->rent,
            'fuelTypeDetails'    => $r->fuelTypeDetails,
            'notes'              => $r->notes,
            'crBy'               => $r->crBy,
            'appBy'              => $r->appBy,
            'status'             => $r->status ?? 'active',
        ]);

        // ======================================================
        // 2️⃣ PROCESS MULTIPLE DOCUMENTS
        // ======================================================
        $vehicleNo   = $vehicle->tVehicleNo ?: ($vehicle->chassisNumber ?: ("Vehicle-" . $vehicle->id));
        $safeVehicle = str_replace([' ', '/', '\\'], '-', $vehicleNo);

        $allowedExts = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];

        if ($r->has('documents') && is_array($r->documents)) {

            foreach ($r->documents as $index => $doc) {

                $type     = strtolower($doc['type'] ?? 'document');
                $safeType = str_replace([' ', '/', '\\'], '-', $type);

                $vehicleFolder = "vehicle_docs/{$safeVehicle}";
                $typeFolder    = $vehicleFolder . "/{$safeType}";

                // Ensure directories exist
                Storage::disk('public')->makeDirectory($vehicleFolder);
                Storage::disk('public')->makeDirectory($typeFolder);

                $filePath = null;

                // ===============================
                // 3️⃣ UPLOAD FILE
                // ===============================
                if ($r->hasFile("documents.$index.file")) {

                    $file = $r->file("documents.$index.file");
                    $ext  = strtolower($file->getClientOriginalExtension());

                    if (!in_array($ext, $allowedExts)) {
                        continue;
                    }

                    // Generate new unique filename
                    $fileName = "{$safeType}_" . now()->format('Ymd_His') . "_" . uniqid() . ".{$ext}";

                    // Upload file into correct folder
                    $filePath = $file->storeAs(
                        $typeFolder,
                        $fileName,
                        'public'
                    );
                }

                // ===============================
                // 4️⃣ SAVE DOCUMENT RECORD
                // ===============================
                TVehicleDocument::create([
                    'vehicleId'          => $vehicle->id,
                    'type'               => $type,
                    'docNo'              => $doc['docNo'] ?? null,
                    'issueDate'          => $doc['issueDate'] ?? null,
                    'expiryDate'         => $doc['expiryDate'] ?? null,
                    'reminderDaysBefore' => $doc['reminderDaysBefore'] ?? 30,
                    'reference'          => $doc['reference'] ?? null,
                    'filePath'           => $filePath,
                    'notes'              => $doc['notes'] ?? null,
                    'crBy'               => auth()->id() ?? $r->crBy,
                    'appBy'              => $r->appBy,
                    'status'             => $doc['status'] ?? 'valid',
                ]);
            }
        }

        // ======================================================
        // 5️⃣ COMMIT
        // ======================================================
        DB::commit();

        return response()->json([
            'success' => true,
            'message' => 'Vehicle & documents saved successfully.',
            'data'    => $vehicle->load('documents'),
        ]);

    } catch (\Throwable $e) {

        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
    }

    // Show
    public function show($id)
    {
        try {

            $vehicle = TVehicle::with([
                'vehicleType:id,name', // add
                'company:id,nameEn',
                'driver:id,employeeId,employeeName',
                'helper:id,employeeId,employeeName',
                'documents' => function ($q) {
                    $q->select(
                        'id',
                        'vehicleId',
                        'type',
                        'docNo',
                        'issueDate',
                        'expiryDate',
                        'status',
                        'filePath',
                        'reminderDaysBefore',
                        'reference',
                        'notes'
                    )->orderBy('id', 'DESC');
                }
            ])
            ->select([
                'id','tVehicleNo','companyId','vehicleTypeId','gpsDeviceId','vehicleModelId',
                'vehicleSize','vehicleCc','purchaseDate','regNo','numberPlate','chassisNumber',
                'engineNo','color','tyreSize','ownership','simNumber','bodyType','capacity',
                'capacityUnit','fuelType','fuelTankCapacity','odometerUnit','currentOdometer','totalKm','totalExp','totalFuel','driverId','helperId','rent',
                'fuelTypeDetails','notes','status',
            ])
            ->find($id);

            if (!$vehicle) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vehicle not found'
                ], 404);
            }

            //  convert to array
            $vehicleData = $vehicle->toArray();

            // remove snake_case relation
            unset($vehicleData['vehicle_type']);

            $summaryMap = $this->vehicleTripFinancialSummaryMap([(int) $vehicle->id]);

            $vehicleTripFinancialSummary = $summaryMap[$vehicle->id]
                ?? $this->defaultVehicleTripFinancialSummary();


            return response()->json([
                'success' => true,
                'data' => [
                    // 'vehicle'   => $vehicle,
                    'vehicle' => [
                        ...$vehicleData,

                        //  camelCase relation
                        'vehicleType' => $vehicle->vehicleType ? [
                            'id'   => $vehicle->vehicleType->id,
                            'name' => $vehicle->vehicleType->name,
                        ] : null,
                        'company' => $vehicle->company ? [
                            'id'   => $vehicle->company->id,
                            'nameEn' => $vehicle->company->nameEn,
                        ] : null,
                        'driver' => $vehicle->driver ? [
                            'id'           => $vehicle->driver->id,
                            'employeeId'   => $vehicle->driver->employeeId,
                            'employeeName' => $vehicle->driver->employeeName,
                        ] : null,

                        'helper' => $vehicle->helper ? [
                            'id'           => $vehicle->helper->id,
                            'employeeId'   => $vehicle->helper->employeeId,
                            'employeeName' => $vehicle->helper->employeeName,
                        ] : null,

                    'vehicleTripFinancialSummary' => $vehicleTripFinancialSummary,
                    ],
                    'documents' => $vehicle->documents->map(function ($doc) {
                        return [
                            'id'         => $doc->id,
                            'type'       => $doc->type,
                            'docNo'      => $doc->docNo,
                            'issueDate'  => optional($doc->issueDate)->format('Y-m-d'),
                            'expiryDate' => optional($doc->expiryDate)->format('Y-m-d'),
                            'reminderDaysBefore'  => $doc->reminderDaysBefore,
                            'reference'           => $doc->reference,
                            'notes'               => $doc->notes,
                            'status'     => $doc->status,
                            'filePath'   => $doc->filePath,
                            'file_url'   => $doc->file_url, // Comes from model accessor
                        ];
                    })
                ]
            ]);

        } catch (\Throwable $e) {

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);

        }
    }


    public function update(Request $r, $id)
    {
        DB::beginTransaction();

        try {
            $vehicle = TVehicle::find($id);
            if (!$vehicle) {
                return response()->json(['message' => 'Vehicle not found.'], 404);
            }

            // Store old values (for ledger rename)
            $oldVehicleNo = $vehicle->tVehicleNo;
            $oldChassisNo = $vehicle->chassisNumber;

            // ============================================
            // 1️⃣ UPDATE VEHICLE BASIC INFO
            // ============================================
            $vehicle->update([
                'tVehicleNo'         => $r->tVehicleNo,
                'companyId'          => $r->companyId,
                'vehicleTypeId'      => $r->vehicleTypeId,
                'gpsDeviceId'        => $r->gpsDeviceId ?: null,
                'vehicleModelId'     => $r->vehicleModelId,
                'vehicleSize'        => $r->vehicleSize,
                'vehicleCc'          => $r->vehicleCc,
                'purchaseDate'       => $r->purchaseDate,
                'regNo'              => $r->regNo,
                'numberPlate'        => $r->numberPlate,
                'chassisNumber'      => $r->chassisNumber,
                'engineNo'           => $r->engineNo,
                'color'              => $r->color,
                'tyreSize'           => $r->tyreSize,
                'ownership'          => $r->ownership,
                'simNumber'          => $r->simNumber ?: null,
                'bodyType'           => $r->bodyType,
                'capacity'           => $r->capacity,
                'capacityUnit'       => $r->capacityUnit,
                'fuelType'           => $r->fuelType,          // array/json as your DB supports
                'fuelTankCapacity'   => $r->fuelTankCapacity,
                'odometerUnit'       => $r->odometerUnit,
                'currentOdometer'    => $r->currentOdometer,
                'totalKm'            => $r->totalKm ?? 0,
                'totalExp'           => $r->totalExp ?? 0,
                'totalFuel'          => $r->totalFuel ?? 0,
                'driverId'           => $r->driverId,
                'helperId'           => $r->helperId,
                'rent'               => $r->rent,
                'fuelTypeDetails'    => $r->fuelTypeDetails,
                'notes'              => $r->notes,
                'appBy'              => $r->appBy,
                'status'             => $r->status ?? 'active',
            ]);

            // ============================================
            // 2️⃣ REMOVE DOCS (status change only)
            // যদি removeDoc এ id আসে -> সেই id গুলোর status change হবে
            // যদি কিছু না মিলে -> কিছুই হবে না
            // ============================================
            $removeDoc = $r->input('removeDoc', []);
            if (is_string($removeDoc)) $removeDoc = json_decode($removeDoc, true) ?: [];

            if (is_array($removeDoc)) {
                $removeIds = array_values(array_filter($removeDoc, fn($v) => $v !== '' && $v !== null));
                if (count($removeIds)) {
                    TVehicleDocument::where('vehicleId', $vehicle->id)
                        ->whereIn('id', $removeIds)
                        ->update(['status' => 'removed']); // ✅ your required status change
                }
            }

            // ============================================
            // 3️⃣ UPDATE DOCUMENTS
            // ✅ Versioning OFF
            // ✅ docNo/issueDate/expiryDate change হলেও same row update হবে
            // ✅ old=replaced হবে না
            // ✅ new row create হবে না, যদি existing doc id থাকে
            // ============================================
            $vehicleNo   = $vehicle->tVehicleNo ?: ($vehicle->chassisNumber ?: "Vehicle-" . $vehicle->id);
            $safeVehicle = str_replace([' ', '/', '\\'], '-', $vehicleNo);

            $allowedExts = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];

            $normDate = function ($d) {
                if ($d === null || $d === '') return null;
                try {
                    return \Carbon\Carbon::parse($d)->format('Y-m-d');
                } catch (\Throwable $e) {
                    return null;
                }
            };

            $docs = $r->input('documents', []);
            if (is_string($docs)) $docs = json_decode($docs, true) ?: [];
            if (!is_array($docs)) $docs = [];

            foreach ($docs as $index => $docData) {

                $type = strtolower(trim((string)($docData['type'] ?? '')));
                if ($type === '') continue;

                $safeType = str_replace([' ', '/', '\\'], '-', $type);

                $vehicleFolder = "vehicle_docs/{$safeVehicle}";
                $typeFolder    = "{$vehicleFolder}/{$safeType}";

                Storage::disk('public')->makeDirectory($vehicleFolder);
                Storage::disk('public')->makeDirectory($typeFolder);

                // incoming identity fields
                $newDocNo      = trim((string)($docData['docNo'] ?? ''));
                $newIssueDate  = $normDate($docData['issueDate'] ?? null);
                $newExpiryDate = $normDate($docData['expiryDate'] ?? null);

                $filePath = null;

                // Upload new file (optional)
                if ($r->hasFile("documents.$index.file")) {
                    $file = $r->file("documents.$index.file");
                    $ext  = strtolower($file->getClientOriginalExtension());

                    if (!in_array($ext, $allowedExts)) {
                        continue;
                    }

                    $fileName = "{$safeType}_" . now()->format("Ymd_His") . "_" . uniqid() . ".{$ext}";
                    $filePath = $file->storeAs($typeFolder, $fileName, 'public');
                }

                // find existing doc (by id if provided)
                $doc = null;
                if (!empty($docData['id'])) {
                    $doc = TVehicleDocument::where('vehicleId', $vehicle->id)->find($docData['id']);
                }

                // ✅ If exists => update same row only
                if ($doc) {

                    $doc->update([
                        'type'               => $type,
                        'docNo'              => $newDocNo,
                        'issueDate'          => $newIssueDate,
                        'expiryDate'         => $newExpiryDate,
                        'reminderDaysBefore' => $docData['reminderDaysBefore'] ?? $doc->reminderDaysBefore,
                        'reference'          => $docData['reference'] ?? $doc->reference,
                        'notes'              => $docData['notes'] ?? $doc->notes,
                        'status'             => $docData['status'] ?? ($doc->status ?? 'valid'),
                        'filePath'           => $filePath ?: $doc->filePath,
                    ]);

                } else {

                    // if no doc by id, create new (first time add)
                    TVehicleDocument::create([
                        'vehicleId'          => $vehicle->id,
                        'type'               => $type,
                        'docNo'              => $newDocNo,
                        'issueDate'          => $newIssueDate,
                        'expiryDate'         => $newExpiryDate,
                        'reminderDaysBefore' => $docData['reminderDaysBefore'] ?? null,
                        'reference'          => $docData['reference'] ?? null,
                        'notes'              => $docData['notes'] ?? null,
                        'status'             => $docData['status'] ?? 'valid',
                        'filePath'           => $filePath,
                        'crBy'               => auth()->id(),
                    ]);
                }
            }

            // ============================================
            // 4️⃣ LEDGER MANAGEMENT (your existing logic)
            // ============================================
            $ledger = AccountLedgerName::where('partyId', $vehicle->id)
                ->where('partyType', 'V')
                ->first();

            $ledgerName = $vehicle->tVehicleNo
                ?: ($vehicle->numberPlate ?: ($vehicle->chassisNumber ?: 'Vehicle-' . $vehicle->id));

            if ($ledger && ($oldVehicleNo !== $vehicle->tVehicleNo || $oldChassisNo !== $vehicle->chassisNumber)) {
                $ledger->update(['name' => $ledgerName]);
            }

            if (in_array($vehicle->status, ['active', 'maintenance']) && !$ledger) {
                $this->ledgerService->addAccountLedger(
                    $ledgerName,
                    $vehicle->regNo ?? 'N/A',
                    12,
                    33,
                    'Vehicle Ledger Account',
                    null,
                    1,
                    'Debit',
                    0,
                    0,
                    true,
                    true,
                    $vehicle->id,
                    'V'
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Vehicle updated successfully',
                'data'    => $vehicle->load('documents'),
            ]);

        } catch (\Throwable $e) {

            DB::rollBack();

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }


    public function statusUpdate(Request $r, $id)
    {
        DB::beginTransaction();
        try {
            $vehicle = TVehicle::find($id);
            if (!$vehicle) {
                return response()->json(['message' => 'Vehicle not found.'], 404);
            }

            // ✅ 1️⃣ Update Vehicle Status
            $vehicle->status = $r->status;
            $vehicle->appBy  = auth()->id() ?? null;
            $vehicle->save();

            // Optional cache clear
            if (isset($this->cacheService)) {
                $this->cacheService->clearAllCache();
            }

            // ✅ 2️⃣ Update Related Documents (status auto-adjust)
            // Example: if vehicle inactive → mark docs as "expired"
            //           if active → keep docs "valid" or custom from request
            $documentStatus = match ($r->status) {
                'inactive'    => 'expired',
                'retired'     => 'expired',
                'maintenance' => 'valid',
                'active'      => 'valid',
                default       => 'pending',
            };

            TVehicleDocument::where('vehicleId', $vehicle->id)
                ->update([
                    'status' => $documentStatus,
                    'appBy'  => auth()->id() ?? $r->appBy,
                ]);

            // ✅ 3️⃣ Ledger Sync (only for active or maintenance)
            if (in_array($vehicle->status, ['active', 'maintenance'])) {
                $existingLedger = AccountLedgerName::where('partyId', $vehicle->id)
                    ->where('partyType', 'V')
                    ->first();

                if (!$existingLedger) {
                    $ledgerName = $vehicle->tVehicleNo
                        ?: ($vehicle->numberPlate ?: ($vehicle->chassisNumber ?: 'Vehicle-' . $vehicle->id));

                    $this->ledgerService->addAccountLedger(
                        $ledgerName,
                        $vehicle->regNo ?? 'N/A',
                        12,
                        33,                                // group_id, sub_group_id
                        'Vehicle Ledger Account',              // Ledger title
                        null,
                        1,
                        'Debit',
                        0,
                        0,
                        true,
                        true,
                        $vehicle->id,
                        'V'                      // partyId, partyType
                    );
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Vehicle and document status updated successfully.',
                'vehicleStatus' => $vehicle->status,
                'documentStatus' => $documentStatus,
            ], 200);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // ✅ Delete
    public function destroy($id)
    {
        $vehicle = TVehicle::findOrFail($id);
        $vehicle->delete();

        return response()->json(['message' => 'Vehicle deleted successfully']);
    }


    //
private function vehicleTripFinancialSummaryMap(array $vehicleIds): array
{
    if (empty($vehicleIds)) {
        return [];
    }

    $tripBill        = $this->sumTripLinkedAmount('trip_customer_bills', $vehicleIds, ['amount', 'bill_amount', 'total_amount']);
    $projectExpense  = $this->sumTripLinkedAmount('trip_expenses', $vehicleIds, ['amount', 'expense_amount', 'total_amount']);
    $tripCost        = $this->sumTripLinkedAmount('trip_supplier_bills', $vehicleIds, ['amount', 'bill_amount', 'total_amount']);
    $fuelCost        = $this->sumTripLinkedAmount('trip_fuel_details', $vehicleIds, ['total_amount', 'amount']);
    $driverBill      = $this->sumTripLinkedAmount('trip_suspense_issues', $vehicleIds, ['advance_amount', 'amount']);

    $maintenanceCost = $this->sumDirectVehicleAmount(
        't_vehicle_maintenance_jobs',
        $vehicleIds,
        ['grand_total', 'total_amount', 'amount'],
        ['completed']
    );

    $map = [];

    foreach ($vehicleIds as $vehicleId) {
        $tripBillValue        = (float) ($tripBill[$vehicleId] ?? 0);
        $projectExpenseValue  = (float) ($projectExpense[$vehicleId] ?? 0);
        $maintenanceCostValue = (float) ($maintenanceCost[$vehicleId] ?? 0);
        $tripCostValue        = (float) ($tripCost[$vehicleId] ?? 0);
        $fuelCostValue        = (float) ($fuelCost[$vehicleId] ?? 0);
        $driverBillValue      = (float) ($driverBill[$vehicleId] ?? 0);

        $balance = $tripBillValue
            - $projectExpenseValue
            - $maintenanceCostValue
            - $tripCostValue
            - $fuelCostValue
            - $driverBillValue;

        $map[$vehicleId] = [
            [
                'label' => 'Trip Bill',
                'value' => round($tripBillValue, 2),
            ],
            [
                'label' => 'Project Expense',
                'value' => round($projectExpenseValue, 2),
            ],
            [
                'label' => 'Maintenance Cost',
                'value' => round($maintenanceCostValue, 2),
            ],
            [
                'label' => 'Trip Cost',
                'value' => round($tripCostValue, 2),
            ],
            [
                'label' => 'Fuel Cost',
                'value' => round($fuelCostValue, 2),
            ],
            [
                'label' => 'Driver Bill',
                'value' => round($driverBillValue, 2),
            ],
            [
                'label' => 'Balance',
                'value' => round($balance, 2),
            ],
        ];
    }

    return $map;
}

private function defaultVehicleTripFinancialSummary(): array
{
    return [
        ['label' => 'Trip Bill', 'value' => 0],
        ['label' => 'Project Expense', 'value' => 0],
        ['label' => 'Maintenance Cost', 'value' => 0],
        ['label' => 'Trip Cost', 'value' => 0],
        ['label' => 'Fuel Cost', 'value' => 0],
        ['label' => 'Driver Bill', 'value' => 0],
        ['label' => 'Balance', 'value' => 0],
    ];
}

private function sumTripLinkedAmount(string $table, array $vehicleIds, array $possibleAmountColumns): array
{
    if (!Schema::hasTable($table) || !Schema::hasTable('t_trips')) {
        return [];
    }

    $amountColumn = $this->firstExistingColumn($table, $possibleAmountColumns);
    $tripFkColumn = $this->firstExistingColumn($table, ['trip_id', 'tripId']);
    $tripVehicleColumn = $this->firstExistingColumn('t_trips', ['vehicle_id', 'vehicleId']);

    if (!$amountColumn || !$tripFkColumn || !$tripVehicleColumn) {
        return [];
    }

    $tripVehicleCol = $this->qcol('t', $tripVehicleColumn);
    $amountCol      = $this->qcol('x', $amountColumn);

    $q = DB::table($table . ' as x')
        ->join('t_trips as t', 't.id', '=', 'x.' . $tripFkColumn)
        ->whereIn('t.' . $tripVehicleColumn, $vehicleIds);

    if (Schema::hasColumn($table, 'deleted_at')) {
        $q->whereNull('x.deleted_at');
    }

    if (Schema::hasColumn('t_trips', 'deleted_at')) {
        $q->whereNull('t.deleted_at');
    }

    if (Schema::hasColumn($table, 'status')) {
        $q->whereIn(DB::raw('LOWER(x.status)'), ['approved', 'completed', 'settled', 'paid']);
    }

    return $q->selectRaw("
            {$tripVehicleCol} AS vehicle_id,
            COALESCE(SUM({$amountCol}), 0) AS total_amount
        ")
        ->groupByRaw($tripVehicleCol)
        ->pluck('total_amount', 'vehicle_id')
        ->map(fn ($value) => (float) $value)
        ->toArray();
}

private function sumDirectVehicleAmount(
    string $table,
    array $vehicleIds,
    array $possibleAmountColumns,
    array $allowedStatuses = []
): array {
    if (!Schema::hasTable($table)) {
        return [];
    }

    $amountColumn = $this->firstExistingColumn($table, $possibleAmountColumns);
    $vehicleColumn = $this->firstExistingColumn($table, ['vehicle_id', 'vehicleId']);

    if (!$amountColumn || !$vehicleColumn) {
        return [];
    }

    $vehicleCol = $this->qcol('x', $vehicleColumn);
    $amountCol  = $this->qcol('x', $amountColumn);

    $q = DB::table($table . ' as x')
        ->whereIn('x.' . $vehicleColumn, $vehicleIds);

    if (Schema::hasColumn($table, 'deleted_at')) {
        $q->whereNull('x.deleted_at');
    }

    if (!empty($allowedStatuses) && Schema::hasColumn($table, 'status')) {
        $q->whereIn(DB::raw('LOWER(x.status)'), $allowedStatuses);
    }

    return $q->selectRaw("
            {$vehicleCol} AS vehicle_id,
            COALESCE(SUM({$amountCol}), 0) AS total_amount
        ")
        ->groupByRaw($vehicleCol)
        ->pluck('total_amount', 'vehicle_id')
        ->map(fn ($value) => (float) $value)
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

private function qcol(string $alias, string $column): string
{
    return '"' . $alias . '"."' . str_replace('"', '""', $column) . '"';
}


public function activeVehicleRaw()
{
    try {
        $vehicles = TVehicle::query()
            ->where('status', 'active')
            ->select([
                'id',
                'tVehicleNo',
                'purchaseDate',
                'numberPlate',
            ])
            ->orderBy('id', 'asc')
            ->get()
            ->map(function ($vehicle) {
                return [
                    'id'          => $vehicle->id,
                    'tVehicleNo'  => $vehicle->tVehicleNo,
                    'purchaseDate'=> $vehicle->purchaseDate
                        ? $vehicle->purchaseDate->format('Y-m-d')
                        : null,
                    'numberPlate' => $vehicle->numberPlate,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $vehicles,
        ], 200);

    } catch (\Throwable $e) {
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

}