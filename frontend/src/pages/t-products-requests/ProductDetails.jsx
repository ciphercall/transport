import { useTranslation } from "react-i18next";

export default function ProductDetails({ productList = [], showDate = true }) {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage.create" });
  // Flatten all product entries
  const flatProducts = productList.flatMap((item) => item.data);

  // Group products by productName
  const groupedProducts = flatProducts.reduce((acc, item) => {
    const name = item.product?.productName || t("unknownProduct");
    if (!acc[name]) acc[name] = [];
    acc[name].push(item);
    return acc;
  }, {});

  return (
    <div className="max-h-[770px] space-y-4 overflow-y-auto rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("productDetails")}
      </h3>

      {flatProducts.length === 0 ? (
        <p className="text-sm text-gray-400">{t("noProducts")}</p>
      ) : (
        Object.entries(groupedProducts).map(([productName, items]) => (
          <div
            key={productName}
            className="rounded-lg border border-emerald-600/40 bg-white p-4 shadow-sm dark:bg-emerald-950/30"
          >
            {/* Product Name shown only once */}
            <h3 className="text-sm font-semibold text-emerald-400">
              {productName}
            </h3>

            {/* Show all qty details for this product */}
            {items.map((item, index) => (
              <div
                key={item.detailId || index}
                className="mt-2 text-sm p-2 rounded-lg text-gray-800 bg-gray-200 dark:bg-emerald-950/50 dark:text-gray-300 dark:border-emerald-600/40"
              >
                {showDate && (
                  <p className="text-gray-900 dark:text-gray-300">
                    {t("fields.requestDate")}: {item.storeRequest?.requestDate || t("notAvailable")}
                  </p>
                )}
                <div className="flex text-xs flex-wrap gap-2">
                  <p>{t("quantities.requested")}: {item.requestedQty || 0}</p>
                  <p>{t("quantities.approved")}: {item.approvedQty || 0}</p>
                  <p>{t("quantities.issued")}: {item.issuedQty || 0}</p>
                  <p>{t("quantities.received")}: {item.receivedQty || 0}</p>
                  <p>{t("quantities.pending")}: {item.pendingQty || 0}</p>
                  <p>{t("quantities.reserved")}: {item.reservedQty || 0}</p>
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
