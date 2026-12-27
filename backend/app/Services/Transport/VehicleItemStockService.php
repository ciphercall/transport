<?php

namespace App\Services\Transport;

use App\Models\TVehicleItemStock;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class VehicleItemStockService
{
    public function paginate(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $q = TVehicleItemStock::query()
            ->with([
                'company:id,nameEn',
                'vehicle:id,tVehicleNo',
                'product:id,productName,productId',
                'category:id,name',
                'subCategory:id,subCategoryName',
                'childCategory:id,childCategoryName',
            ]);

            //personal item add
            // if (!empty($filters['onlyPersonalItem']) && $filters['onlyPersonalItem'] === true) {
            //     $q->whereHas('category', function ($qq) {
            //         $qq->whereRaw('LOWER(TRIM(name)) = ?', ['personal item']);
            //     });
            // }

            //category_id wise
            // if (!empty($filters['onlyPersonalItem']) && $filters['onlyPersonalItem'] === true) {
            //     $q->where('category_id', 7);
            // }

            if (!empty($filters['onlyPersonalItem']) && $filters['onlyPersonalItem'] === true) {
                $q->whereHas('subCategory', function ($qq) {
                    $qq->whereRaw('LOWER(TRIM("subCategoryName")) = ?', ['personal item']);
                });
            }



        // ----------------------
        // Filters (single + multi)
        // ----------------------
        $this->applyIdFilter($q, 'company_id', $filters, 'companyId', 'companyIds');
        $this->applyIdFilter($q, 'vehicle_id', $filters, 'vehicleId', 'vehicleIds');
        $this->applyIdFilter($q, 'category_id', $filters, 'categoryId', 'categoryIds');
        $this->applyIdFilter($q, 'sub_category_id', $filters, 'subCategoryId', 'subCategoryIds');
        $this->applyIdFilter($q, 'child_category_id', $filters, 'childCategoryId', 'childCategoryIds');
        $this->applyIdFilter($q, 'product_id', $filters, 'productId', 'productIds');

        // usage_type (single + multi)
        if (!empty($filters['usageType'])) {
            $q->where('usage_type', $filters['usageType']);
        } elseif (!empty($filters['usageTypes']) && is_array($filters['usageTypes'])) {
            $q->whereIn('usage_type', array_values(array_filter($filters['usageTypes'])));
        }

        // status
        if (!empty($filters['status'])) {
            $q->where('status', $filters['status']);
        }

        // qty range
        $qtyMin = isset($filters['qtyMin']) ? (float)$filters['qtyMin'] : null;
        $qtyMax = isset($filters['qtyMax']) ? (float)$filters['qtyMax'] : null;

        if ($qtyMin !== null) $q->where('qty', '>=', $qtyMin);
        if ($qtyMax !== null) $q->where('qty', '<=', $qtyMax);

        // date range (created_at)
        if (!empty($filters['startDate'])) {
            $q->whereDate('created_at', '>=', $filters['startDate']);
        }
        if (!empty($filters['endDate'])) {
            $q->whereDate('created_at', '<=', $filters['endDate']);
        }

        // search (product/vehicle)
        if (!empty($filters['search'])) {
            $term = trim($filters['search']);
            $q->where(function ($qq) use ($term) {
                $qq->whereHas('product', function ($p) use ($term) {
                    $p->where('productName', 'ILIKE', "%{$term}%")
                      ->orWhere('productId', 'ILIKE', "%{$term}%");
                })->orWhereHas('vehicle', function ($v) use ($term) {
                    $v->where('tVehicleNo', 'ILIKE', "%{$term}%");
                    //   ->orWhere('vehicleName', 'ILIKE', "%{$term}%");
                });
            });
        }

        // ----------------------
        // Sorting
        // ----------------------
        $sortBy  = $filters['sortBy']  ?? 'created_at';
        $sortDir = strtolower($filters['sortDir'] ?? 'desc');

        $allowedSortBy = ['created_at', 'qty', 'id'];
        if (!in_array($sortBy, $allowedSortBy, true)) $sortBy = 'created_at';
        if (!in_array($sortDir, ['asc', 'desc'], true)) $sortDir = 'desc';

        $q->orderBy($sortBy, $sortDir);

        // Pagination
        return $q->paginate($perPage)->appends($filters);
    }

    private function applyIdFilter($query, string $dbCol, array $filters, string $singleKey, string $multiKey): void
    {
        if (!empty($filters[$singleKey])) {
            $query->where($dbCol, (int)$filters[$singleKey]);
            return;
        }

        if (!empty($filters[$multiKey]) && is_array($filters[$multiKey])) {
            $ids = array_values(array_filter(array_map('intval', $filters[$multiKey])));
            if (!empty($ids)) $query->whereIn($dbCol, $ids);
        }
    }
}