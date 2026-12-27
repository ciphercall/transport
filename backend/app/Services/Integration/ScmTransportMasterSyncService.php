<?php

namespace App\Services\Integration;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

class ScmTransportMasterSyncService
{
    /*
    |--------------------------------------------------------------------------
    | SCM API URL
    |--------------------------------------------------------------------------
    */
    private const CATALOG_URL =
        'https://scm.ciphercall.dev/api/v2/integration/transport/catalog';

    /*
    |--------------------------------------------------------------------------
    | Transport database table names
    |--------------------------------------------------------------------------
    */
    private const CATEGORY_TABLE = 'categories';
    private const SUB_CATEGORY_TABLE = 'sub_categories';
    private const CHILD_CATEGORY_TABLE = 'child_categories';
    private const UNIT_TABLE = 'units';
    private const BRAND_TABLE = 'brands';
    private const PRODUCT_TABLE = 'products';

    private array $columnCache = [];
    private array $conflicts = [];

    /*
    |--------------------------------------------------------------------------
    | API connection check
    |--------------------------------------------------------------------------
    */
    public function preview(): array
    {
        $response = $this->fetchCatalog();

        $data = $response['data'];

        $categoryCount = 0;
        $subCategoryCount = 0;
        $childCategoryCount = 0;

        foreach ($data['categories'] ?? [] as $category) {
            $categoryCount++;

            foreach ($category['subCategories'] ?? [] as $subCategory) {
                $subCategoryCount++;

                foreach (
                    $subCategory['childCategories'] ?? []
                    as $childCategory
                ) {
                    $childCategoryCount++;
                }
            }
        }

        return [
            'success' => true,
            'message' => 'SCM catalog API connected successfully.',
            'source' => $response['meta']['source'] ?? 'scm',
            'version' => $response['meta']['version'] ?? null,
            'generatedAt' => $response['meta']['generatedAt'] ?? null,

            'counts' => [
                'categories' => $categoryCount,
                'subCategories' => $subCategoryCount,
                'childCategories' => $childCategoryCount,
                'units' => count($data['units'] ?? []),
                'brands' => count($data['brands'] ?? []),
                'products' => count($data['products'] ?? []),
            ],
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Main sync
    |--------------------------------------------------------------------------
    */
    public function sync(): array
    {
        $response = $this->fetchCatalog();

        $data = $response['data'];

        $stats = [
            'categories' => [
                'created' => 0,
                'updated' => 0,
                'unchanged' => 0,
                'conflict' => 0,
            ],
            'subCategories' => [
                'created' => 0,
                'updated' => 0,
                'unchanged' => 0,
                'conflict' => 0,
            ],
            'childCategories' => [
                'created' => 0,
                'updated' => 0,
                'unchanged' => 0,
                'conflict' => 0,
            ],
            'units' => [
                'created' => 0,
                'updated' => 0,
                'unchanged' => 0,
                'conflict' => 0,
            ],
            'brands' => [
                'created' => 0,
                'updated' => 0,
                'unchanged' => 0,
                'conflict' => 0,
            ],
            'products' => [
                'created' => 0,
                'updated' => 0,
                'unchanged' => 0,
                'conflict' => 0,
            ],
        ];

        $this->conflicts = [];

        DB::transaction(function () use ($data, &$stats) {
            /*
            |--------------------------------------------------------------------------
            | 1. Category → SubCategory → ChildCategory
            |--------------------------------------------------------------------------
            */
            foreach ($data['categories'] ?? [] as $remoteCategory) {
                $categoryId = (int) ($remoteCategory['id'] ?? 0);

                if ($categoryId <= 0) {
                    continue;
                }

                $result = $this->saveCategory($remoteCategory);

                $stats['categories'][$result]++;

                foreach (
                    $remoteCategory['subCategories'] ?? []
                    as $remoteSubCategory
                ) {
                    $subCategoryId =
                        (int) ($remoteSubCategory['id'] ?? 0);

                    if ($subCategoryId <= 0) {
                        continue;
                    }

                    $result = $this->saveSubCategory(
                        $remoteSubCategory,
                        $categoryId
                    );

                    $stats['subCategories'][$result]++;

                    foreach (
                        $remoteSubCategory['childCategories'] ?? []
                        as $remoteChildCategory
                    ) {
                        $childCategoryId =
                            (int) ($remoteChildCategory['id'] ?? 0);

                        if ($childCategoryId <= 0) {
                            continue;
                        }

                        $result = $this->saveChildCategory(
                            $remoteChildCategory,
                            $subCategoryId
                        );

                        $stats['childCategories'][$result]++;
                    }
                }
            }

            /*
            |--------------------------------------------------------------------------
            | 2. Unit
            |--------------------------------------------------------------------------
            */
            foreach ($data['units'] ?? [] as $remoteUnit) {
                $unitId = (int) ($remoteUnit['id'] ?? 0);

                if ($unitId <= 0) {
                    continue;
                }

                $result = $this->saveUnit($remoteUnit);

                $stats['units'][$result]++;
            }

            /*
            |--------------------------------------------------------------------------
            | 3. Brand
            |--------------------------------------------------------------------------
            */
            $brandNameMap = [];

            foreach ($data['brands'] ?? [] as $remoteBrand) {
                $brandId = (int) ($remoteBrand['id'] ?? 0);

                if ($brandId <= 0) {
                    continue;
                }

                $result = $this->saveBrand($remoteBrand);

                $stats['brands'][$result]++;

                $brandNameMap[$brandId] =
                    trim((string) ($remoteBrand['name'] ?? ''));
            }

            /*
            |--------------------------------------------------------------------------
            | 4. Product
            |--------------------------------------------------------------------------
            */
            foreach ($data['products'] ?? [] as $remoteProduct) {
                $productId = (int) ($remoteProduct['id'] ?? 0);

                if ($productId <= 0) {
                    continue;
                }

                $result = $this->saveProduct(
                    $remoteProduct,
                    $brandNameMap
                );

                $stats['products'][$result]++;
            }
        }, 3);

        /*
        |--------------------------------------------------------------------------
        | PostgreSQL sequences reset
        |--------------------------------------------------------------------------
        */
        $this->resetPostgresSequence(self::CATEGORY_TABLE);
        $this->resetPostgresSequence(self::SUB_CATEGORY_TABLE);
        $this->resetPostgresSequence(self::CHILD_CATEGORY_TABLE);
        $this->resetPostgresSequence(self::UNIT_TABLE);
        $this->resetPostgresSequence(self::BRAND_TABLE);
        $this->resetPostgresSequence(self::PRODUCT_TABLE);

        return [
            'success' => true,
            'message' => 'SCM master data synced successfully.',
            'stats' => $stats,
            'conflictTotal' => count($this->conflicts),
            'conflicts' => $this->conflicts,
            'source' => $response['meta']['source'] ?? 'scm',
            'version' => $response['meta']['version'] ?? null,
            'generatedAt' => $response['meta']['generatedAt'] ?? null,
            'syncedAt' => now()->toDateTimeString(),
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | SCM API GET request
    |--------------------------------------------------------------------------
    */
    private function fetchCatalog(): array
    {
        $response = Http::acceptJson()
            ->timeout(120)
            ->retry(3, 1000)
            ->get(self::CATALOG_URL);

        $response->throw();

        $json = $response->json();

        if (!is_array($json)) {
            throw new RuntimeException(
                'SCM API returned invalid JSON response.'
            );
        }

        if (($json['success'] ?? false) !== true) {
            throw new RuntimeException(
                $json['message'] ?? 'SCM API request failed.'
            );
        }

        if (!is_array($json['data'] ?? null)) {
            throw new RuntimeException(
                'SCM API data field is missing.'
            );
        }

        return $json;
    }

    /*
    |--------------------------------------------------------------------------
    | Category sync
    |--------------------------------------------------------------------------
    */
    private function saveCategory(array $remote): string
    {
        $table = self::CATEGORY_TABLE;

        $id = (int) $remote['id'];

        $nameColumn = $this->resolveColumn(
            $table,
            [
                'name',
                'categoryName',
                'category_name',
            ]
        );

        $values = [
            $nameColumn => $remote['name'] ?? "Category-{$id}",
        ];

        $companyColumn = $this->findExistingColumn(
            $table,
            [
                'companyId',
                'company_id',
            ]
        );

        if ($companyColumn) {
            $values[$companyColumn] =
                $remote['companyId'] ?? null;
        }

        $this->addCommonColumns(
            $table,
            $values,
            $remote['status'] ?? 'active'
        );

        return $this->saveByExactId(
            $table,
            $id,
            $values
        );
    }

    /*
    |--------------------------------------------------------------------------
    | SubCategory sync
    |--------------------------------------------------------------------------
    */
    private function saveSubCategory(
        array $remote,
        int $categoryId
    ): string {
        $table = self::SUB_CATEGORY_TABLE;

        $id = (int) $remote['id'];

        $nameColumn = $this->resolveColumn(
            $table,
            [
                'name',
                'subCategoryName',
                'sub_category_name',
            ]
        );

        $categoryColumn = $this->resolveColumn(
            $table,
            [
                'categoryId',
                'category_id',
            ]
        );

        $values = [
            $nameColumn =>
                $remote['name'] ?? "SubCategory-{$id}",

            /*
             * SCM category ID = Transport category ID
             */
            $categoryColumn => $categoryId,
        ];

        $this->addCommonColumns(
            $table,
            $values,
            $remote['status'] ?? 'active'
        );

        return $this->saveByExactId(
            $table,
            $id,
            $values
        );
    }

    /*
    |--------------------------------------------------------------------------
    | ChildCategory sync
    |--------------------------------------------------------------------------
    */
    private function saveChildCategory(
        array $remote,
        int $subCategoryId
    ): string {
        $table = self::CHILD_CATEGORY_TABLE;

        $id = (int) $remote['id'];

        $nameColumn = $this->resolveColumn(
            $table,
            [
                'name',
                'childCategoryName',
                'child_category_name',
            ]
        );

        $subCategoryColumn = $this->resolveColumn(
            $table,
            [
                'subCategoryId',
                'sub_category_id',
            ]
        );

        $values = [
            $nameColumn =>
                $remote['name'] ?? "ChildCategory-{$id}",

            /*
             * SCM SubCategory ID =
             * Transport SubCategory ID
             */
            $subCategoryColumn => $subCategoryId,
        ];

        $this->addCommonColumns(
            $table,
            $values,
            $remote['status'] ?? 'active'
        );

        return $this->saveByExactId(
            $table,
            $id,
            $values
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Unit sync
    |--------------------------------------------------------------------------
    */
    private function saveUnit(array $remote): string
    {
        $table = self::UNIT_TABLE;

        $id = (int) $remote['id'];

        $nameColumn = $this->resolveColumn(
            $table,
            [
                'name',
                'unitName',
                'unit_name',
            ]
        );

        $values = [
            $nameColumn => $remote['name'] ?? "Unit-{$id}",
        ];

        $qtyColumn = $this->findExistingColumn(
            $table,
            [
                'qty',
                'quantity',
            ]
        );

        if ($qtyColumn) {
            $values[$qtyColumn] =
                $remote['qty'] ?? null;
        }

        $companyColumn = $this->findExistingColumn(
            $table,
            [
                'companyId',
                'company_id',
            ]
        );

        if ($companyColumn) {
            $values[$companyColumn] =
                $remote['companyId'] ?? null;
        }

        $this->addCommonColumns(
            $table,
            $values,
            $remote['status'] ?? 'active'
        );

        return $this->saveByExactId(
            $table,
            $id,
            $values
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Brand sync
    |--------------------------------------------------------------------------
    */
    private function saveBrand(array $remote): string
    {
        $table = self::BRAND_TABLE;

        $id = (int) $remote['id'];

        $nameColumn = $this->resolveColumn(
            $table,
            [
                'name',
                'brandName',
                'brand_name',
            ]
        );

        $values = [
            $nameColumn => $remote['name'] ?? "Brand-{$id}",
        ];

        $contactColumn = $this->findExistingColumn(
            $table,
            [
                'contactNumber',
                'contact_number',
                'phone',
                'mobile',
            ]
        );

        if ($contactColumn) {
            $values[$contactColumn] =
                $remote['contactNumber'] ??
                $remote['contact_number'] ??
                null;
        }

        $descriptionColumn = $this->findExistingColumn(
            $table,
            [
                'description',
                'note',
            ]
        );

        if ($descriptionColumn) {
            $values[$descriptionColumn] =
                $remote['description'] ??
                $remote['note'] ??
                null;
        }

        $categoryColumn = $this->findExistingColumn(
            $table,
            [
                'categoryId',
                'category_id',
            ]
        );

        if ($categoryColumn) {
            $values[$categoryColumn] =
                $remote['categoryId'] ??
                $remote['category_id'] ??
                null;
        }

        $this->addCommonColumns(
            $table,
            $values,
            $remote['status'] ?? 'active'
        );

        return $this->saveByExactId(
            $table,
            $id,
            $values
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Product sync
    |--------------------------------------------------------------------------
    | SCM products.id = Transport products.id
    */
    private function saveProduct(
        array $remote,
        array $brandNameMap
    ): string {
        $table = self::PRODUCT_TABLE;

        $id = (int) $remote['id'];

        $productCodeColumn = $this->resolveColumn(
            $table,
            [
                'productId',
                'product_id',
                'sku',
                'code',
            ]
        );

        $productNameColumn = $this->resolveColumn(
            $table,
            [
                'productName',
                'product_name',
                'name',
            ]
        );

        $sku = trim((string) (
            $remote['sku'] ??
            $remote['productId'] ??
            ''
        ));

        if ($sku === '') {
            $sku = "SCM-{$id}";
        }

        $duplicateProductId = DB::table($table)
            ->where($productCodeColumn, $sku)
            ->where('id', '<>', $id)
            ->value('id');

        if ($duplicateProductId) {
            throw new RuntimeException(
                "SCM product sync conflict: SKU {$sku} belongs to " .
                "Transport product ID {$duplicateProductId}, " .
                "but SCM product ID is {$id}."
            );
        }

        $values = [
            $productCodeColumn => $sku,
            $productNameColumn =>
                $remote['name'] ??
                $remote['productName'] ??
                "Product-{$id}",
        ];

        $this->setColumnValue(
            $table,
            $values,
            ['companyId', 'company_id'],
            $remote['companyId'] ?? null
        );

        /*
         * Same-to-same primary IDs sync
         */
        $this->setColumnValue(
            $table,
            $values,
            ['categoryId', 'category_id'],
            $remote['categoryId'] ?? null
        );

        $this->setColumnValue(
            $table,
            $values,
            ['subCategoryId', 'sub_category_id'],
            $remote['subCategoryId'] ?? null
        );

        $this->setColumnValue(
            $table,
            $values,
            ['childCategoryId', 'child_category_id'],
            $remote['childCategoryId'] ?? null
        );

        $this->setColumnValue(
            $table,
            $values,
            ['unitId', 'unit_id'],
            $remote['unitId'] ?? null
        );


        if (
            array_key_exists('brandId', $remote) ||
            array_key_exists('brand_id', $remote)
        ) {
            $remoteBrandId =
                $remote['brandId'] ??
                $remote['brand_id'] ??
                null;

            $this->setColumnValue(
                $table,
                $values,
                ['brandId', 'brand_id'],
                $remoteBrandId
            );


            $brandNameColumn = $this->findExistingColumn(
                $table,
                [
                    'addBrandName',
                    'brandName',
                    'brand_name',
                ]
            );

            if ($brandNameColumn) {
                $brandId = (int) ($remoteBrandId ?? 0);

                $values[$brandNameColumn] =
                    $brandId > 0
                        ? ($brandNameMap[$brandId] ?? null)
                        : null;
            }
        }

        $this->setColumnValue(
            $table,
            $values,
            ['uomGroupId', 'uom_group_id'],
            $remote['uomGroupId'] ?? null,
            array_key_exists('uomGroupId', $remote) ||
            array_key_exists('uom_group_id', $remote)
        );


        $this->setRemoteValueIfPresent(
            $table,
            $values,
            $remote,
            ['basePrice', 'base_price'],
            ['basePrice', 'base_price']
        );

        $this->setRemoteValueIfPresent(
            $table,
            $values,
            $remote,
            ['image'],
            ['image']
        );

        $this->setRemoteValueIfPresent(
            $table,
            $values,
            $remote,
            ['description'],
            ['description']
        );

        $this->setRemoteValueIfPresent(
            $table,
            $values,
            $remote,
            ['shortName', 'short_name'],
            ['shortName', 'short_name']
        );

        $this->setRemoteValueIfPresent(
            $table,
            $values,
            $remote,
            ['sizeOrWeight', 'size_or_weight'],
            ['sizeOrWeight', 'size_or_weight']
        );

        $this->setRemoteValueIfPresent(
            $table,
            $values,
            $remote,
            ['productType', 'product_type'],
            ['productType', 'product_type']
        );

        $this->addCommonColumns(
            $table,
            $values,
            $remote['status'] ?? 'approved'
        );


        $insertOnlyValues = [];

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['productType', 'product_type'],
            'Product from Purchase'
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['batchNo', 'batch_no'],
            false
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['basePrice', 'base_price'],
            0
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['minStock', 'min_stock'],
            0
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['sn'],
            false
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['qrCode', 'qr_code'],
            false
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['isSaleAble', 'is_sale_able'],
            false
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['usage_type', 'usageType'],
            'general'
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['is_consumable', 'isConsumable'],
            false
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['assetType', 'asset_type'],
            'Current Assets'
        );

        $this->setColumnValue(
            $table,
            $insertOnlyValues,
            ['crBy', 'createdBy', 'created_by'],
            auth()->id() ?? 1
        );

        return $this->saveByExactId(
            $table,
            $id,
            $values,
            $insertOnlyValues
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Optional column helper
    |--------------------------------------------------------------------------
    */
    private function setColumnValue(
        string $table,
        array &$values,
        array $possibleColumns,
        mixed $value,
        bool $shouldSet = true
    ): void {
        if (!$shouldSet) {
            return;
        }

        $column = $this->findExistingColumn(
            $table,
            $possibleColumns
        );

        if ($column) {
            $values[$column] = $value;
        }
    }


    private function setRemoteValueIfPresent(
        string $table,
        array &$values,
        array $remote,
        array $remoteKeys,
        array $localColumns
    ): void {
        foreach ($remoteKeys as $remoteKey) {
            if (array_key_exists($remoteKey, $remote)) {
                $this->setColumnValue(
                    $table,
                    $values,
                    $localColumns,
                    $remote[$remoteKey]
                );

                return;
            }
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Common columns
    |--------------------------------------------------------------------------
    */
    private function addCommonColumns(
        string $table,
        array &$values,
        string $status
    ): void {
        if (Schema::hasColumn($table, 'status')) {
            $values['status'] = $status;
        }

        /*
         * Soft deleted row restore
         */
        if (Schema::hasColumn($table, 'deleted_at')) {
            $values['deleted_at'] = null;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Exact ID insert/update
    |--------------------------------------------------------------------------
    */
    private function saveByExactId(
        string $table,
        int $id,
        array $values,
        array $insertOnlyValues = []
    ): string {
        $values = $this->filterExistingColumns(
            $table,
            $values
        );

        $existing = DB::table($table)
            ->where('id', $id)
            ->first();

        /*
        |--------------------------------------------------------------------------
        | Existing row
        |--------------------------------------------------------------------------
        */
        if ($existing) {
            $businessChanges = [];
            $safeChanges = [];

            foreach ($values as $column => $incomingValue) {
                $currentValue = $existing->{$column} ?? null;

                if (
                    $this->syncValuesAreEqual(
                        $currentValue,
                        $incomingValue
                    )
                ) {
                    continue;
                }

                $change = [
                    'field' => $column,
                    'label' => $this->humanizeColumn($column),
                    'localValue' => $this->normalizeConflictValue($currentValue),
                    'scmValue' => $this->normalizeConflictValue($incomingValue),
                ];


                if (in_array($column, ['status', 'deleted_at'], true)) {
                    $safeChanges[$column] = $incomingValue;
                    continue;
                }

                $businessChanges[$column] = $change;
            }

            if (!empty($businessChanges)) {
                $this->conflicts[] = [
                    'entityType' => $this->entityTypeFromTable($table),
                    'entityLabel' => $this->entityLabelFromTable($table),
                    'table' => $table,
                    'id' => $id,
                    'displayName' => $this->resolveConflictDisplayName(
                        $table,
                        $existing,
                        $values,
                        $id
                    ),
                    'changedFields' => array_values($businessChanges),
                ];

                return 'conflict';
            }

            if (empty($safeChanges)) {
                return 'unchanged';
            }

            if (Schema::hasColumn($table, 'updated_at')) {
                $safeChanges['updated_at'] = now();
            }

            DB::table($table)
                ->where('id', $id)
                ->update($safeChanges);

            return 'updated';
        }

        /*
        |--------------------------------------------------------------------------
        | New row
        |--------------------------------------------------------------------------
        */
        $values = array_merge(
            $insertOnlyValues,
            $values
        );

        $values = $this->filterExistingColumns(
            $table,
            $values
        );

        /*
         * SCM primary ID = Transport primary ID
         */
        $values['id'] = $id;

        if (Schema::hasColumn($table, 'created_at')) {
            $values['created_at'] = now();
        }

        if (Schema::hasColumn($table, 'updated_at')) {
            $values['updated_at'] = now();
        }

        DB::table($table)->insert($values);

        return 'created';
    }

    private function entityTypeFromTable(string $table): string
    {
        return match ($table) {
            self::CATEGORY_TABLE => 'categories',
            self::SUB_CATEGORY_TABLE => 'subCategories',
            self::CHILD_CATEGORY_TABLE => 'childCategories',
            self::UNIT_TABLE => 'units',
            self::BRAND_TABLE => 'brands',
            self::PRODUCT_TABLE => 'products',
            default => $table,
        };
    }

    private function entityLabelFromTable(string $table): string
    {
        return match ($table) {
            self::CATEGORY_TABLE => 'Category',
            self::SUB_CATEGORY_TABLE => 'Sub Category',
            self::CHILD_CATEGORY_TABLE => 'Child Category',
            self::UNIT_TABLE => 'Unit',
            self::BRAND_TABLE => 'Brand',
            self::PRODUCT_TABLE => 'Product',
            default => ucfirst(str_replace('_', ' ', $table)),
        };
    }

    private function resolveConflictDisplayName(
        string $table,
        object $existing,
        array $incomingValues,
        int $id
    ): string {
        $possibleColumns = match ($table) {
            self::PRODUCT_TABLE => [
                'productName',
                'product_name',
                'name',
                'productId',
                'product_id',
            ],
            default => [
                'name',
                'categoryName',
                'subCategoryName',
                'childCategoryName',
                'unitName',
                'brandName',
            ],
        };

        foreach ($possibleColumns as $column) {
            $localValue = $existing->{$column} ?? null;
            $scmValue = $incomingValues[$column] ?? null;

            if ($localValue !== null && trim((string) $localValue) !== '') {
                if (
                    $scmValue !== null &&
                    trim((string) $scmValue) !== '' &&
                    !$this->syncValuesAreEqual($localValue, $scmValue)
                ) {
                    return trim((string) $localValue) .
                        ' → ' . trim((string) $scmValue);
                }

                return trim((string) $localValue);
            }

            if ($scmValue !== null && trim((string) $scmValue) !== '') {
                return trim((string) $scmValue);
            }
        }

        return $this->entityLabelFromTable($table) . " #{$id}";
    }

    private function humanizeColumn(string $column): string
    {
        $labels = [
            'productId' => 'Product Code',
            'product_id' => 'Product Code',
            'productName' => 'Product Name',
            'product_name' => 'Product Name',
            'companyId' => 'Company ID',
            'company_id' => 'Company ID',
            'categoryId' => 'Category ID',
            'category_id' => 'Category ID',
            'subCategoryId' => 'Sub Category ID',
            'sub_category_id' => 'Sub Category ID',
            'childCategoryId' => 'Child Category ID',
            'child_category_id' => 'Child Category ID',
            'unitId' => 'Unit ID',
            'unit_id' => 'Unit ID',
            'brandId' => 'Brand ID',
            'brand_id' => 'Brand ID',
            'uomGroupId' => 'UOM Group ID',
            'uom_group_id' => 'UOM Group ID',
            'contactNumber' => 'Contact Number',
            'contact_number' => 'Contact Number',
            'basePrice' => 'Base Price',
            'base_price' => 'Base Price',
            'shortName' => 'Short Name',
            'short_name' => 'Short Name',
            'sizeOrWeight' => 'Size / Weight',
            'size_or_weight' => 'Size / Weight',
            'productType' => 'Product Type',
            'product_type' => 'Product Type',
            'addBrandName' => 'Brand Name',
        ];

        if (isset($labels[$column])) {
            return $labels[$column];
        }

        $label = preg_replace('/(?<!^)[A-Z]/', ' $0', $column);
        $label = str_replace('_', ' ', (string) $label);

        return ucwords(trim($label));
    }

    private function normalizeConflictValue(mixed $value): mixed
    {
        if ($value === null) {
            return null;
        }

        if (is_bool($value)) {
            return $value;
        }

        if (is_numeric($value)) {
            return $value + 0;
        }

        return trim((string) $value);
    }

    /*
    |--------------------------------------------------------------------------
    | Existing database columns only
    |--------------------------------------------------------------------------
    */
    private function filterExistingColumns(
        string $table,
        array $values
    ): array {
        $columns = $this->getColumns($table);

        return array_filter(
            $values,
            fn ($value, $column) =>
                in_array($column, $columns, true),
            ARRAY_FILTER_USE_BOTH
        );
    }

    private function resolveColumn(
        string $table,
        array $possibleColumns
    ): string {
        $column = $this->findExistingColumn(
            $table,
            $possibleColumns
        );

        if (!$column) {
            throw new RuntimeException(
                "Required column not found in {$table}. Expected: " .
                implode(', ', $possibleColumns)
            );
        }

        return $column;
    }

    private function findExistingColumn(
        string $table,
        array $possibleColumns
    ): ?string {
        $columns = $this->getColumns($table);

        foreach ($possibleColumns as $column) {
            if (in_array($column, $columns, true)) {
                return $column;
            }
        }

        return null;
    }

    private function getColumns(string $table): array
    {
        if (!isset($this->columnCache[$table])) {
            if (!Schema::hasTable($table)) {
                throw new RuntimeException(
                    "Table {$table} does not exist."
                );
            }

            $this->columnCache[$table] =
                Schema::getColumnListing($table);
        }

        return $this->columnCache[$table];
    }

    /*
    |--------------------------------------------------------------------------
    | PostgreSQL sequence reset
    |--------------------------------------------------------------------------
    */
    private function resetPostgresSequence(
        string $table
    ): void {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        $result = DB::selectOne(
            "SELECT pg_get_serial_sequence(?, 'id') AS sequence_name",
            [$table]
        );

        $sequenceName =
            $result->sequence_name ?? null;

        if (!$sequenceName) {
            return;
        }

        $maxId = (int) DB::table($table)->max('id');

        if ($maxId <= 0) {
            return;
        }

        DB::statement(
            'SELECT setval(CAST(? AS regclass), ?, true)',
            [
                $sequenceName,
                $maxId,
            ]
        );
    }

    //helper
    private function syncValuesAreEqual(
        mixed $current,
        mixed $incoming
    ): bool {

        if ($current === null && $incoming === null) {
            return true;
        }

        /*
         * Boolean comparison
         */
        if (is_bool($incoming)) {
            return (bool) $current === $incoming;
        }

        /*
         * Numeric comparison
         */
        if (
            is_numeric($current) &&
            is_numeric($incoming)
        ) {
            return abs(
                (float) $current - (float) $incoming
            ) < 0.000001;
        }

        return trim((string) $current) ===
            trim((string) $incoming);
    }


}
