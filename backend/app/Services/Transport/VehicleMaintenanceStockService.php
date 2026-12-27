<?php

namespace App\Services\Transport;

use App\Models\TVehicleMaintenanceJob;
use App\Models\TVehicleMaintenanceRequest;
use App\Models\Product;
use App\Models\TVehicleItemStock;
use Illuminate\Support\Facades\DB;

class VehicleMaintenanceStockService
{

    private array $stockIssueSources = [
        'stock', 'purchase', 'vendor', 'other',
    ];


    private string $ledgerTrType = 'vehicle_maintenance';

    public function postOnCompleted(
        TVehicleMaintenanceJob $job,
        int $userId,
        ?bool $forceAuthorBy = null
    ): array {
        return DB::transaction(function () use ($job, $userId, $forceAuthorBy) {

            $job = TVehicleMaintenanceJob::with('details')
                ->where('id', $job->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (strtolower((string) $job->status) !== 'completed') {
                return [
                    'posted' => false,
                    'reason' => 'status_not_completed',
                ];
            }

            $exists = DB::table('feed_production_ledgers')
                ->where('transactionId', $job->id)
                ->where('trType', $this->ledgerTrType)
                ->whereNull('deleted_at')
                ->exists();

            if ($exists) {
                return [
                    'posted' => false,
                    'reason' => 'already_posted',
                ];
            }

            $sectorId = $this->resolveSectorId($job);

            if (!$sectorId) {
                throw new \RuntimeException("sectorId not found for maintenance job id={$job->id}");
            }

            $companyId = $this->resolveCompanyId($job);

            $remarksBase = trim("Vehicle Maintenance Job #" . ($job->job_no ?? $job->id));

            $ledgerInserted      = 0;
            $feedStockUpdated    = 0;
            $feedStockCreated    = 0;
            $vehicleStockTouched = 0;
            $authorByParts       = 0;
            $normalStockParts    = 0;

            foreach ($job->details as $part) {

                $productId = (int) ($part->part_id ?? 0);
                $qty       = (float) ($part->quantity ?? 0);

                if ($productId <= 0 || $qty <= 0) {
                    continue;
                }

                [$categoryId, $subCategoryId, $childCategoryId] =
                    $this->resolveProductCategoryTree($productId, $sectorId, $part);

                $expDate = $this->resolveExpDate($productId);

                $usageType = $this->mapUsageType((string) ($part->source ?? ''));

                /*
                |--------------------------------------------------------------------------
                | Part wise isAuthorBy resolve
                |--------------------------------------------------------------------------
                | Ei value t_vehicle_maintenance_parts table theke ashbe.
                | Frontend theke pathano lagbe na.
                */
                $partIsAuthorBy = $forceAuthorBy !== null
                    ? (bool) $forceAuthorBy
                    : $this->boolValue(
                        $part->getAttribute('isAuthorBy')
                        ?? $part->getAttribute('is_author_by')
                        ?? false
                    );

                /*
                |--------------------------------------------------------------------------
                | Batch Nos prepare
                |--------------------------------------------------------------------------
                */
                $batchNos = $part->batch_no ?? [];

                if (is_string($batchNos)) {
                    $decoded = json_decode($batchNos, true);
                    $batchNos = is_array($decoded) ? $decoded : [];
                }

                if (!is_array($batchNos)) {
                    $batchNos = [];
                }

                $filteredBatches = array_values(array_filter(array_map(function ($b) {
                    if ($b === null) {
                        return null;
                    }

                    $b = trim((string) $b);

                    return $b !== '' ? $b : null;
                }, $batchNos)));

                $batchNoForStock = !empty($filteredBatches)
                    ? implode(',', array_unique($filteredBatches))
                    : null;

                $unitCost = (float) ($part->unit_price ?? 0);

                /*
                |--------------------------------------------------------------------------
                | Vehicle Item Stock Update
                |--------------------------------------------------------------------------
                | Ei logic ager moto thakbe.
                */
                TVehicleItemStock::updateOrCreate(
                    [
                        'vehicle_id' => (int) $job->vehicle_id,
                        'product_id' => $productId,
                    ],
                    [
                        'company_id'        => $companyId,
                        'category_id'       => $categoryId,
                        'sub_category_id'   => $subCategoryId,
                        'child_category_id' => $childCategoryId,
                        'usage_type'        => $usageType,
                        'status'            => 'active',
                        'unitCost'          => $unitCost > 0 ? $unitCost : null,
                        'batchNo'           => $batchNoForStock,
                    ]
                );

                TVehicleItemStock::where('vehicle_id', (int) $job->vehicle_id)
                    ->where('product_id', $productId)
                    ->update([
                        'qty'        => DB::raw('COALESCE(qty,0) + ' . round($qty, 2)),
                        'unitCost'   => $unitCost > 0 ? $unitCost : DB::raw('"unitCost"'),
                        'batchNo'    => $batchNoForStock !== null ? $batchNoForStock : DB::raw('"batchNo"'),
                        'updated_at' => now(),
                    ]);

                $vehicleStockTouched++;

                /*
                |--------------------------------------------------------------------------
                | isAuthorBy TRUE Logic
                |--------------------------------------------------------------------------
                | Stock validation atkabena.
                | feed_stocks closing hit hobe na.
                | issueQty plus hobe.
                */
                if ($partIsAuthorBy) {
                    $authorIssueResult = $this->postAuthorByIssueWithoutClosing(
                        sectorId: $sectorId,
                        productId: $productId,
                        issueQty: $qty,
                        batchNos: $batchNos,
                        unitCost: $unitCost,
                        date: $job->job_date ?? date('Y-m-d'),
                        transactionId: (int) $job->id,
                        remarks: $remarksBase,
                        appBy: $userId,
                        categoryId: $categoryId,
                        subCategoryId: $subCategoryId,
                        childCategoryId: $childCategoryId,
                        expDate: $expDate
                    );

                    $ledgerInserted   += $authorIssueResult['ledger_inserted'];
                    $feedStockUpdated += $authorIssueResult['feed_stock_updated'];
                    $feedStockCreated += $authorIssueResult['feed_stock_created'];
                    $authorByParts++;

                    continue;
                }

                /*
                |--------------------------------------------------------------------------
                | Normal Stock Issue Logic
                |--------------------------------------------------------------------------
                | isAuthorBy false hole ager stock validation/deduct logic cholbe.
                */
                $source = strtolower(trim((string) ($part->source ?? '')));

                if (!in_array($source, $this->stockIssueSources, true)) {
                    continue;
                }

                $deductResult = $this->deductIssueFromBatches(
                    sectorId: $sectorId,
                    productId: $productId,
                    totalIssueQty: $qty,
                    batchNos: $batchNos,
                    unitCost: $unitCost,
                    date: $job->job_date ?? date('Y-m-d'),
                    transactionId: (int) $job->id,
                    remarks: $remarksBase,
                    appBy: $userId,
                    categoryId: $categoryId,
                    subCategoryId: $subCategoryId,
                    childCategoryId: $childCategoryId,
                    expDate: $expDate
                );

                $ledgerInserted   += $deductResult['ledger_inserted'];
                $feedStockUpdated += $deductResult['feed_stock_updated'];
                $normalStockParts++;
            }

            return [
                'posted'     => true,
                'sectorId'   => $sectorId,
                'isAuthorBy' => $authorByParts > 0,
                'counts'     => [
                    'vehicle_item_stocks_touched'   => $vehicleStockTouched,
                    'author_by_parts'               => $authorByParts,
                    'normal_stock_parts'            => $normalStockParts,
                    'feed_stocks_rows_updated'      => $feedStockUpdated,
                    'feed_stocks_rows_created'      => $feedStockCreated,
                    'feed_production_ledgers_added' => $ledgerInserted,
                ],
            ];
        });
    }

    // -------------------- helpers --------------------

    private function resolveSectorId(TVehicleMaintenanceJob $job): ?int
    {
        if (!empty($job->sector_id)) return (int) $job->sector_id;
        if (!empty($job->sectorId))  return (int) $job->sectorId;

        if (!empty($job->maintenance_request_id)) {
            $req = TVehicleMaintenanceRequest::query()
                ->select(['id', 'sector_id', 'sectorId'])
                ->find($job->maintenance_request_id);

            if ($req) {
                if (!empty($req->sector_id)) return (int) $req->sector_id;
                if (!empty($req->sectorId))  return (int) $req->sectorId;
            }
        }

        return null;
    }

    private function resolveCompanyId(TVehicleMaintenanceJob $job): int
    {
        if (!empty($job->company_id)) return (int) $job->company_id;
        if (auth()->check() && !empty(auth()->user()->company_id)) return (int) auth()->user()->company_id;
        return 3;
    }

    private function mapUsageType(string $source): string
    {
        $s = strtolower(trim($source));
        return match ($s) {
            'vehicle_personal_item' => 'vehicle_personal_item',
            'personal_item'         => 'personal_item',
            'both'                  => 'both',
            default                 => 'others',
        };
    }


    private function resolveProductCategoryTree(int $productId, ?int $sectorId, $part): array
    {
        $p = Product::find($productId);

        // read both snake_case + camelCase
        $categoryId = (int) ($p?->getAttribute('category_id') ?? $p?->getAttribute('categoryId') ?? 0);

        $subCategoryId = (int) (
            $p?->getAttribute('sub_category_id')
            ?? $p?->getAttribute('subCategoryId')
            ?? ($part->subCategoryId ?? 0)
        );

        $childCategoryId = (int) (
            $p?->getAttribute('child_category_id')
            ?? $p?->getAttribute('childCategoryId')
            ?? ($part->childCategoryId ?? 0)
        );

        if ($categoryId <= 0 && $subCategoryId > 0) {
            $categoryId = (int) DB::table('sub_categories')->where('id', $subCategoryId)->value('category_id');
        }

        if ($childCategoryId <= 0 && $subCategoryId > 0) {
            $childCategoryId = (int) DB::table('child_categories')
                ->where('sub_category_id', $subCategoryId)
                ->orderBy('id')
                ->value('id');
        }

        if (($categoryId <= 0 || $subCategoryId <= 0 || $childCategoryId <= 0) && $sectorId) {
            $fs = DB::table('feed_stocks')
                ->where('sectorId', $sectorId)
                ->where('productId', $productId)
                ->orderByDesc('id')
                ->first();

            if ($fs) {
                $categoryId      = $categoryId      > 0 ? $categoryId      : (int)($fs->categoryId ?? 0);
                $subCategoryId   = $subCategoryId   > 0 ? $subCategoryId   : (int)($fs->subCategoryId ?? 0);
                $childCategoryId = $childCategoryId > 0 ? $childCategoryId : (int)($fs->childCategoryId ?? 0);
            }
        }

        if ($categoryId <= 0 || !DB::table('categories')->where('id', $categoryId)->exists()) {
            throw new \RuntimeException("Invalid categoryId for productId={$productId}. Please set product category properly.");
        }
        if ($subCategoryId <= 0 || !DB::table('sub_categories')->where('id', $subCategoryId)->exists()) {
            throw new \RuntimeException("Invalid subCategoryId for productId={$productId}. Please set product subCategory properly.");
        }
        if ($childCategoryId <= 0 || !DB::table('child_categories')->where('id', $childCategoryId)->exists()) {
            throw new \RuntimeException("Invalid childCategoryId for productId={$productId}. Please set product childCategory properly.");
        }

        return [$categoryId, $subCategoryId, $childCategoryId];
    }

    private function resolveExpDate(int $productId)
    {
        $p = Product::find($productId);
        return $p?->getAttribute('expDate') ?? $p?->getAttribute('exp_date') ?? null;
    }

    //
    private function boolValue($value): bool
{
    if (is_bool($value)) {
        return $value;
    }

    if (is_numeric($value)) {
        return (int) $value === 1;
    }

    $value = strtolower(trim((string) $value));

    return in_array($value, ['1', 'true', 'yes', 'y'], true);
}

private function postAuthorByIssueWithoutClosing(
    int $sectorId,
    int $productId,
    float $issueQty,
    array $batchNos,
    float $unitCost,
    string $date,
    int $transactionId,
    string $remarks,
    int $appBy,
    int $categoryId,
    int $subCategoryId,
    int $childCategoryId,
    $expDate
): array {
    $issueQty = round($issueQty, 2);

    if ($issueQty <= 0) {
        return [
            'ledger_inserted'    => 0,
            'feed_stock_updated' => 0,
            'feed_stock_created' => 0,
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Batch prepare
    |--------------------------------------------------------------------------
    */
    $batchNo = $this->firstBatchNo($batchNos);

    /*
    |--------------------------------------------------------------------------
    | Find latest stock
    |--------------------------------------------------------------------------
    | First exact batch check.
    | If exact batch not found, latest product stock check.
    */
    $stockRow = null;

    /*
    |--------------------------------------------------------------------------
    | Stock row for update
    |--------------------------------------------------------------------------
    | Exact batch pele oi row update hobe.
    | Exact batch na pele latest product row update hobe.
    */
    if ($batchNo !== null) {
        $stockRow = DB::table('feed_stocks')
            ->where('sectorId', $sectorId)
            ->where('productId', $productId)
            ->where('batchNo', $batchNo)
            ->lockForUpdate()
            ->orderByDesc('id')
            ->first();
    }

    if (!$stockRow) {
        $stockRow = DB::table('feed_stocks')
            ->where('sectorId', $sectorId)
            ->where('productId', $productId)
            ->lockForUpdate()
            ->orderByDesc('id')
            ->first();
    }

    $oldClosing = $stockRow ? (float) ($stockRow->closing ?? 0) : 0;

    /*
    |--------------------------------------------------------------------------
    | Price row for average
    |--------------------------------------------------------------------------
    */
    $priceStockRow = null;

    if ($batchNo !== null) {
        $priceStockRow = DB::table('feed_stocks')
            ->where('sectorId', $sectorId)
            ->where('productId', $productId)
            ->where('batchNo', $batchNo)
            ->where('closing', '>', 0)
            ->orderByDesc('id')
            ->first();
    }

    if (!$priceStockRow) {
        $priceStockRow = DB::table('feed_stocks')
            ->where('sectorId', $sectorId)
            ->where('productId', $productId)
            ->where('closing', '>', 0)
            ->orderByDesc('id')
            ->first();
    }

    $finalUnitCost = $this->resolveAuthorByUnitCost($priceStockRow, $unitCost);

    $stockBatchNo = $stockRow->batchNo ?? $batchNo;

    $feedStockUpdated = 0;
    $feedStockCreated = 0;

    /*
    |--------------------------------------------------------------------------
    | Existing stock row update
    |--------------------------------------------------------------------------
    | closing change হবে না.
    */
    if ($stockRow) {
        DB::table('feed_stocks')
            ->where('id', $stockRow->id)
            ->update([
                'trDate'          => $date,
                'issueQty'        => DB::raw('COALESCE("issueQty", 0) + ' . $issueQty),
                'unitCost'        => $finalUnitCost,
                'categoryId'      => $categoryId,
                'subCategoryId'   => $subCategoryId,
                'childCategoryId' => $childCategoryId,
                'expDate'         => $expDate,
                'updated_at'      => now(),
            ]);

        $feedStockUpdated++;
    }

    /*
    |--------------------------------------------------------------------------
    | No stock row found
    |--------------------------------------------------------------------------
    | New row create হবে.
    | closing 0 থাকবে.
    | issueQty direct add হবে.
    */
    if (!$stockRow) {
        DB::table('feed_stocks')->insert([
            'sectorId'        => $sectorId,
            'productId'       => $productId,
            'trDate'          => $date,
            'receiveQty'      => 0,
            'issueQty'        => $issueQty,
            'closing'         => 0,
            'unitCost'        => $finalUnitCost,
            'batchNo'         => $batchNo,
            'expDate'         => $expDate,
            'categoryId'      => $categoryId,
            'subCategoryId'   => $subCategoryId,
            'childCategoryId' => $childCategoryId,
            'created_at'      => now(),
            'updated_at'      => now(),
        ]);

        $feedStockCreated++;
    }

    /*
    |--------------------------------------------------------------------------
    | Ledger insert
    |--------------------------------------------------------------------------
    | issue record থাকবে, কিন্তু closingBalance same থাকবে.
    */
    DB::table('feed_production_ledgers')->insert([
        'sectorId'        => $sectorId,
        'productId'       => $productId,
        'transactionId'   => $transactionId,
        'trType'          => $this->ledgerTrType,
        'date'            => $date,
        'qty'             => round(0 - $issueQty, 2),
        'lockQty'         => 0,
        'closingBalance'  => $oldClosing,
        'remarks'         => $remarks,
        'appBy'           => $appBy,
        'status'          => 'valid',
        'receiveQty'      => 0,
        'issueQty'        => $issueQty,
        'unitCost'        => $finalUnitCost,
        'batchNo'         => $stockBatchNo,
        'expDate'         => $expDate,
        'categoryId'      => $categoryId,
        'subCategoryId'   => $subCategoryId,
        'childCategoryId' => $childCategoryId,
        'created_at'      => now(),
        'updated_at'      => now(),
    ]);

    return [
        'ledger_inserted'    => 1,
        'feed_stock_updated' => $feedStockUpdated,
        'feed_stock_created' => $feedStockCreated,
    ];
}

private function firstBatchNo(array $batchNos): ?string
{
    foreach ($batchNos as $batchNo) {
        if ($batchNo === null) {
            continue;
        }

        $batchNo = trim((string) $batchNo);

        if ($batchNo !== '') {
            return $batchNo;
        }
    }

    return null;
}

private function resolveAuthorByUnitCost($stockRow, float $maintenanceUnitCost): ?float
{
    $maintenanceUnitCost = round((float) $maintenanceUnitCost, 2);

    if (!$stockRow) {
        return $maintenanceUnitCost > 0 ? $maintenanceUnitCost : null;
    }

    $oldClosing = (float) ($stockRow->closing ?? 0);
    $oldUnitCost = (float) ($stockRow->unitCost ?? 0);

    /*
    |--------------------------------------------------------------------------
    | Stock থাকলে average
    |--------------------------------------------------------------------------
    */
    if ($oldClosing > 0 && $oldUnitCost > 0 && $maintenanceUnitCost > 0) {
        return round(($oldUnitCost + $maintenanceUnitCost) / 2, 2);
    }

    /*
    |--------------------------------------------------------------------------
    | Stock 0 হলে maintenance price direct
    |--------------------------------------------------------------------------
    */
    if ($maintenanceUnitCost > 0) {
        return $maintenanceUnitCost;
    }

    /*
    |--------------------------------------------------------------------------
    | Maintenance price না থাকলে old price keep
    |--------------------------------------------------------------------------
    */
    return $oldUnitCost > 0 ? $oldUnitCost : null;
}
    //

    private function deductIssueFromBatches(
        int $sectorId,
        int $productId,
        float $totalIssueQty,
        array $batchNos,
        float $unitCost,
        string $date,
        int $transactionId,
        string $remarks,
        int $appBy,
        int $categoryId,
        int $subCategoryId,
        int $childCategoryId,
        $expDate
    ): array {

        $remaining        = round($totalIssueQty, 2);
        $ledgerInserted   = 0;
        $feedStockUpdated = 0;

        /*
        |--------------------------------------------------------------------------
        | Batch prepare
        |--------------------------------------------------------------------------
        | Maintenance part er batch_no array -> issue .
        */
        $orderedBatches = array_values(array_filter(array_map(function ($b) {
            if ($b === null) {
                return null;
            }

            $b = trim((string) $b);

            return $b !== '' ? $b : null;
        }, $batchNos)));

        if (empty($orderedBatches)) {
            $orderedBatches = [null];
        }

        foreach ($orderedBatches as $batchNo) {
            if ($remaining <= 0) {
                break;
            }

            /*
            |--------------------------------------------------------------------------
            | Find exact batch stock
            |--------------------------------------------------------------------------
            */
            $stockRowQ = DB::table('feed_stocks')
                ->where('sectorId', $sectorId)
                ->where('productId', $productId);

            if ($batchNo === null) {
                $stockRowQ->whereNull('batchNo');
            } else {
                $stockRowQ->where('batchNo', (string) $batchNo);
            }

            $stockRow = $stockRowQ
                ->lockForUpdate()
                ->first();

            if (!$stockRow) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'stock' => "No stock batch found for product ID {$productId}. Batch: {$batchNo}.",
                ]);
            }

            $currentClosing = (float) ($stockRow->closing ?? 0);

            if ($currentClosing <= 0) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'stock' => "Batch stock is empty for product ID {$productId}. Batch: {$batchNo}.",
                ]);
            }

            $deduct = min($remaining, $currentClosing);
            $deduct = round($deduct, 2);

            $newClosing = round($currentClosing - $deduct, 2);

            /*
            |--------------------------------------------------------------------------
            | Batch wise stock update
            |--------------------------------------------------------------------------
            */
            DB::table('feed_stocks')
                ->where('id', $stockRow->id)
                ->update([
                    'trDate'          => $date,
                    'issueQty'        => DB::raw('COALESCE("issueQty", 0) + ' . $deduct),
                    'unitCost'        => $unitCost > 0 ? $unitCost : ($stockRow->unitCost ?? null),
                    'closing'         => $newClosing,
                    'categoryId'      => $categoryId,
                    'subCategoryId'   => $subCategoryId,
                    'childCategoryId' => $childCategoryId,
                    'updated_at'      => now(),
                ]);

            $feedStockUpdated++;

            /*
            |--------------------------------------------------------------------------
            | Ledger insert
            |--------------------------------------------------------------------------
            */
            DB::table('feed_production_ledgers')->insert([
                'sectorId'        => $sectorId,
                'productId'       => $productId,
                'transactionId'   => $transactionId,
                'trType'          => $this->ledgerTrType,
                'date'            => $date,
                'qty'             => round(0 - $deduct, 2),
                'lockQty'         => 0,
                'closingBalance'  => $newClosing,
                'remarks'         => $remarks,
                'appBy'           => $appBy,
                'status'          => 'valid',
                'receiveQty'      => 0,
                'issueQty'        => $deduct,
                'unitCost'        => $unitCost,
                'batchNo'         => $batchNo,
                'expDate'         => $expDate,
                'categoryId'      => $categoryId,
                'subCategoryId'   => $subCategoryId,
                'childCategoryId' => $childCategoryId,
                'created_at'      => now(),
                'updated_at'      => now(),
            ]);

            $ledgerInserted++;

            $remaining = round($remaining - $deduct, 2);
        }

        /*
        |--------------------------------------------------------------------------
        | If total requested issue not completed, fail
        |--------------------------------------------------------------------------
        */
        if ($remaining > 0) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'stock' => "Insufficient batch stock for product ID {$productId}. Remaining issue qty: {$remaining}.",
            ]);
        }

        return [
            'remaining'          => $remaining,
            'ledger_inserted'    => $ledgerInserted,
            'feed_stock_updated' => $feedStockUpdated,
        ];
    }
}