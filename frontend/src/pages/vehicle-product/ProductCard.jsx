import React, { useMemo } from "react";
import { XMarkIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import VTypesService from "@/services/VTypesService.js";
import { useTranslation } from "react-i18next";

export default function ProductCard({
  product,
  setProductList,
  originalList = [],
  fetchData,
  randomGradient,
  simple,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleProductPage",
  });
  // Use a consistent unique key (existing id or product_id)
  const uniqueKey = product.id || product.product_id;

  // Find original item (if exists)
  const originalItem = useMemo(() => {
    return originalList.find(
      (item) => (item.id || item.product_id) === uniqueKey,
    );
  }, [originalList, uniqueKey]);

  // Detect if this item is changed (new or qty updated)
  const isChanged =
    product.isNew ||
    (originalItem && Number(originalItem.qty) !== Number(product.qty));

  // Handle quantity change
  const handleQtyChange = (e) => {
    let value = Number(e.target.value);
    if (value < 1) value = 1;

    setProductList((prev) =>
      prev.map((item) =>
        (item.id || item.product_id) === uniqueKey
          ? { ...item, qty: value }
          : item,
      ),
    );
  };

  // Handle deleting the product
  const handleDelete = async () => {
    // If it's new → remove locally
    if (product.isNew || !product.id) {
      setProductList((prev) =>
        prev.filter((item) => (item.id || item.product_id) !== uniqueKey),
      );
      return;
    }

    // If it's existing → call delete API
    await handleSweetAction({
      value: "delete",
      service: new VTypesService(),
      id: product.id,
    });

    // Remove from list after API call
    setProductList((prev) =>
      prev.filter((item) => (item.id || item.product_id) !== uniqueKey),
    );

    // Optional: refetch from server
    fetchData();
  };

  return (
    <div
      className={clsx(
        "relative flex items-center justify-between rounded-lg p-6 transition-all duration-300",
        product.isNew
          ? "bg-green-400 text-white"
          : isChanged
            ? "bg-gray-400 text-white"
            : "bg-amber-600 text-white",
      )}
    >
      <p className="font-medium">{product.productName}</p>

      <input
        type="number"
        min="1"
        value={product.qty}
        onChange={handleQtyChange}
        className={clsx(
          "w-16 rounded-lg border border-gray-300 px-2 py-1 text-center",
          isChanged ? "bg-gray-400 text-white" : "bg-white text-gray-700",
        )}
        disabled={simple}
        aria-label={t("quantity")}
      />

      {!simple ? (
        <XMarkIcon
          onClick={handleDelete}
          title={t("remove_product")}
          className="absolute right-1 top-1 h-5 w-5 cursor-pointer text-white transition-colors duration-300 hover:text-red-600"
        />
      ) : null}
    </div>
  );
}
