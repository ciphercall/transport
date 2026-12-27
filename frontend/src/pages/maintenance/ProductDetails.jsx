import { LabelField, SelectField } from "@/components/ui/FromField.jsx";
import { PlusIcon } from "@heroicons/react/16/solid";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

const toNumberArray = (values) => [
  ...new Set(
    (Array.isArray(values)
      ? values
      : values !== null && values !== undefined && values !== ""
        ? [values]
        : []
    )
      .map(Number)
      .filter((value) => Number.isFinite(value) && value > 0),
  ),
];

const getProductId = (product) => {
  const productId = Number(
    product?.id ?? product?.productId ?? product?.part_id ?? product?.partId,
  );

  return Number.isFinite(productId) && productId > 0 ? productId : null;
};

const getProductTypeId = (product) => {
  const typeId = Number(
    product?.childCategoryId ??
      product?.subCategoryId ??
      product?.productTypeId ??
      product?.childCategory?.id ??
      product?.subCategory?.id,
  );

  return Number.isFinite(typeId) && typeId > 0 ? typeId : null;
};

const getProductName = (product) =>
  product?.productName ??
  product?.name ??
  product?.part_name ??
  product?.product_name ??
  "Unknown product";

const getUnitName = (product) => {
  if (typeof product?.unitName === "string") {
    return product.unitName;
  }

  if (typeof product?.unit === "string") {
    return product.unit;
  }

  return (
    product?.unit?.unitName ?? product?.unit?.name ?? product?.unit_name ?? ""
  );
};

const getChildCategoryName = (product) =>
  product?.childCategoryName ??
  product?.child_category_name ??
  product?.childCategory?.name ??
  product?.subCategoryName ??
  product?.subCategory?.name ??
  "";

/**
 * Normalize API products so the parent component's existing
 * normalizeProduct() function receives the expected properties.
 */
const normalizeApiProduct = (product, parentItem = {}) => {
  const productId = getProductId(product);

  const parentCategoryId = Number(parentItem?.id);

  const childCategoryId =
    getProductTypeId(product) ??
    getProductTypeId(parentItem) ??
    (Number.isFinite(parentCategoryId) && parentCategoryId > 0
      ? parentCategoryId
      : null);

  const childCategoryName =
    getChildCategoryName(product) ||
    getChildCategoryName(parentItem) ||
    parentItem?.name ||
    "";

  return {
    ...product,

    id: productId,

    productName: getProductName(product),

    unitName: getUnitName(product),

    childCategoryId,

    childCategoryName,

    stockList: Array.isArray(product?.stockList) ? product.stockList : [],

    serialList: Array.isArray(product?.serialList) ? product.serialList : [],
  };
};
/**
 * Supports responses such as:
 *
 * 1. [{ id, productName }]
 *
 * 2. {
 *      data: [{ id, productName }]
 *    }
 *
 * 3. [
 *      {
 *        childCategoryId: 10,
 *        childCategoryName: "Electrical",
 *        details: [{ id, productName }]
 *      }
 *    ]
 *
 * 4. {
 *      data: {
 *        data: [...]
 *      }
 *    }
 */
const extractProductsFromResponse = (response) => {
  const payload = response?.data ?? response;

  let sourceList = [];

  if (Array.isArray(payload)) {
    sourceList = payload;
  } else if (Array.isArray(payload?.data)) {
    sourceList = payload.data;
  } else if (Array.isArray(payload?.details)) {
    sourceList = payload.details;
  } else if (Array.isArray(payload?.products)) {
    sourceList = payload.products;
  } else if (Array.isArray(payload?.productList)) {
    sourceList = payload.productList;
  } else if (Array.isArray(payload?.data?.data)) {
    sourceList = payload.data.data;
  } else if (Array.isArray(payload?.data?.details)) {
    sourceList = payload.data.details;
  }

  const products = sourceList.flatMap((item) => {
    if (Array.isArray(item?.details)) {
      return item.details.map((product) => normalizeApiProduct(product, item));
    }

    if (Array.isArray(item?.products)) {
      return item.products.map((product) => normalizeApiProduct(product, item));
    }

    if (Array.isArray(item?.productList)) {
      return item.productList.map((product) =>
        normalizeApiProduct(product, item),
      );
    }

    return [normalizeApiProduct(item)];
  });

  return Array.from(
    new Map(
      products
        .filter((product) => {
          const productId = getProductId(product);

          return (
            product &&
            Number.isFinite(Number(productId)) &&
            Number(productId) > 0
          );
        })
        .map((product) => [Number(getProductId(product)), product]),
    ).values(),
  );
};

const extractSelectedOptions = (event, selectedOptions, options) => {
  const rawValues = Array.isArray(selectedOptions)
    ? selectedOptions
    : Array.isArray(event)
      ? event
      : Array.isArray(event?.target?.value)
        ? event.target.value
        : [];

  return rawValues
    .map((item) => {
      if (item && typeof item === "object") {
        return item;
      }

      return options.find((option) => Number(option.value) === Number(item));
    })
    .filter(Boolean);
};

export default function ProductDetails({
  productList = [],
  selectedProducts = [],
  onRowClick,
  clickedJobIds,
  formData,
  setFormData,
  setShow,
  setError,
  setPro_id,
  reload,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMaintenance",
  });
  /*
   * Dropdown contains only:
   * 1. Existing selected products (edit/request fallback)
   * 2. Products returned for the selected sector and product type
   *
   * This prevents the all-product API from bypassing sector stock checks.
   */
  const jobProductOptions = useMemo(() => {
    const selectedFallbackProducts = (
      Array.isArray(selectedProducts) ? selectedProducts : []
    ).map((detail) =>
      normalizeApiProduct({
        ...detail,

        id: detail?.part_id ?? detail?.id,

        productName: detail?.part_name ?? detail?.productName,

        unitName: detail?.unit ?? detail?.unitName,
      }),
    );

    const normalizedSectorProducts = (
      Array.isArray(productList) ? productList : []
    ).map((product) => normalizeApiProduct(product));

    const mergedProducts = Array.from(
      new Map(
        [...selectedFallbackProducts, ...normalizedSectorProducts]
          .filter((product) => getProductId(product))
          .map((product) => [Number(getProductId(product)), product]),
      ).values(),
    );

    return mergedProducts.map((product) => {
      const productId = Number(getProductId(product));
      const productName = getProductName(product);
      const childCategoryName = getChildCategoryName(product);

      return {
        value: productId,
        productId,

        productTypeId: getProductTypeId(product),

        label: `${productName}${
          childCategoryName ? ` → ${childCategoryName}` : ""
        }`,

        productName,
        childCategoryName,

        originalProduct: {
          ...product,
          id: productId,
          productName,
          childCategoryName,
        },
      };
    });
  }, [productList, selectedProducts]);

  /*
   * Selected dropdown values come from formData.details.
   */
  const selectedOptions = useMemo(() => {
    const selectedIds = new Set(
      (Array.isArray(selectedProducts) ? selectedProducts : [])
        .map((detail) => Number(detail?.part_id ?? detail?.id))
        .filter((productId) => Number.isFinite(productId) && productId > 0),
    );

    return jobProductOptions.filter((option) =>
      selectedIds.has(Number(option.productId)),
    );
  }, [jobProductOptions, selectedProducts]);

  const applyProductSelection = (nextProductIds) => {
    const normalizedNextIds = toNumberArray(nextProductIds);

    const nextIdSet = new Set(normalizedNextIds);

    const currentDetails = Array.isArray(selectedProducts)
      ? selectedProducts
      : [];

    const currentIdSet = new Set(
      currentDetails
        .map((detail) => Number(detail.part_id))
        .filter((productId) => Number.isFinite(productId) && productId > 0),
    );

    const addedIds = normalizedNextIds.filter(
      (productId) => !currentIdSet.has(productId),
    );

    const removedDetails = currentDetails.filter(
      (detail) => !nextIdSet.has(Number(detail.part_id)),
    );

    const remainingDetails = currentDetails.filter((detail) =>
      nextIdSet.has(Number(detail.part_id)),
    );

    const addedOptions = addedIds
      .map((productId) =>
        jobProductOptions.find(
          (option) => Number(option.productId) === Number(productId),
        ),
      )
      .filter(Boolean);

    const removedTypeIds = new Set(
      removedDetails
        .map(getProductTypeId)
        .filter((typeId) => Number.isFinite(typeId) && typeId > 0),
    );

    const remainingTypeIds = new Set(
      [
        ...remainingDetails.map(getProductTypeId),

        ...addedOptions.map((option) => option.productTypeId),
      ].filter((typeId) => Number.isFinite(typeId) && typeId > 0),
    );

    const addedTypeIds = [
      ...new Set(
        addedOptions
          .map((option) => Number(option.productTypeId))
          .filter((typeId) => Number.isFinite(typeId) && typeId > 0),
      ),
    ];

    setError?.("");
    setPro_id?.(normalizedNextIds);

    /*
     * Product type synchronization remains unchanged.
     */
    setFormData?.((previousData) => {
      const previousTypeIds = toNumberArray(previousData?.product_type);

      const retainedTypeIds = previousTypeIds.filter(
        (typeId) => !removedTypeIds.has(typeId) || remainingTypeIds.has(typeId),
      );

      return {
        ...previousData,

        product_type: [...new Set([...retainedTypeIds, ...addedTypeIds])],
      };
    });

    /*
     * Remove unchecked products.
     */
    removedDetails.forEach((detail) => {
      onRowClick?.({
        id: Number(detail.part_id),
        productName: detail.part_name,
      });
    });

    /*
     * Add newly selected products.
     */
    addedOptions.forEach((option) => {
      if (option.originalProduct) {
        onRowClick?.(option.originalProduct);
      }
    });
  };

  const handleProductSelection = (event, selectedOptionsFromField) => {
    if (!formData?.sector_id) {
      setError?.(t("select_sector_first"));

      return;
    }

    const normalizedOptions = extractSelectedOptions(
      event,
      selectedOptionsFromField,
      jobProductOptions,
    );

    const selectedProductIds = [
      ...new Set(
        normalizedOptions
          .map((option) => Number(option.productId ?? option.value))
          .filter((productId) => Number.isFinite(productId) && productId > 0),
      ),
    ];

    applyProductSelection(selectedProductIds);
  };

  const currentSelectedProductIds = () =>
    toNumberArray(
      (Array.isArray(selectedProducts) ? selectedProducts : []).map(
        (detail) => detail.part_id,
      ),
    );

  const handleTableRowClick = (product) => {
    const productId = Number(getProductId(product));

    if (!Number.isFinite(productId) || productId <= 0) {
      return;
    }

    const currentSelectedIds = currentSelectedProductIds();

    const nextSelectedIds = currentSelectedIds.includes(productId)
      ? currentSelectedIds.filter((selectedId) => selectedId !== productId)
      : [...currentSelectedIds, productId];

    applyProductSelection(nextSelectedIds);
  };

  const emptyMessage = (() => {
    if (!formData?.sector_id) {
      return t("select_sector_first");
    }

    if (toNumberArray(formData?.product_type).length === 0) {
      return t("select_product_types");
    }

    return t("no_job_product");
  })();

  return (
    <div className="rounded-lg border border-emerald-600 p-2 shadow-sm dark:bg-emerald-950/30">
      <div className="mb-4">
        <LabelField htmlFor="details_products">{t("job_products")}</LabelField>

        <div className="mt-4 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <SelectField
              name="details_products"
              options={jobProductOptions}
              value={selectedOptions}
              onChange={handleProductSelection}
              placeholder={
                !formData?.sector_id
                  ? t("select_sector_first")
                  : jobProductOptions.length === 0
                    ? t("no_sector_stock_product")
                    : t("select_job_products")
              }
              isClearable
              isMultiple
              isSearchable
              isDisabled={!formData?.sector_id}
            />
          </div>

          <button
            type="button"
            onClick={() => setShow?.("product")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-500 text-white transition hover:bg-emerald-600"
            aria-label={t("add_new_product")}
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {productList.length === 0 ? (
        <p className="text-sm text-gray-400">{emptyMessage}</p>
      ) : (
        <div className="max-h-[500px] overflow-x-auto overflow-y-auto rounded-md border border-emerald-700/50 scrollbar-thin">
          <table className="min-w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-emerald-600 text-xs uppercase text-white">
              <tr>
                {[t("name"), t("stock"), !clickedJobIds && t("pending_short")]
                  .filter(Boolean)
                  .map((heading) => (
                    <th
                      key={heading}
                      className="border border-emerald-700 px-4 py-2 text-left"
                    >
                      {heading}
                    </th>
                  ))}
              </tr>
            </thead>

            <tbody>
              {productList.map((item) => {
                const itemId = Number(getProductId(item));

                const isSelected = selectedProducts.some(
                  (selectedProduct) =>
                    Number(selectedProduct.part_id) === itemId,
                );

                return (
                  <tr
                    key={itemId}
                    onClick={() => handleTableRowClick(item)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? "bg-amber-600/30 text-gray-800 dark:text-emerald-100"
                        : "text-gray-900 hover:bg-emerald-800/20 dark:text-gray-400"
                    }`}
                  >
                    <td className="border border-emerald-700 px-2 py-2">
                      {item.productName}
                    </td>

                    <td className="border border-emerald-700 px-2 py-2">
                      {Number(item?.lastClosingBalance || 0)} {item.unitName}
                    </td>

                    {!clickedJobIds && (
                      <td className="border border-emerald-700 px-2 py-2">
                        {Number(item?.pendingQty || 0)} {item.unitName}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedProducts.length > 0 && (
        <div className="mt-4 text-sm text-emerald-400">
          ✅ {t("products_added", { count: selectedProducts.length })}
        </div>
      )}
    </div>
  );
}
