import { useTranslation } from "react-i18next";

export default function ProductDetails({
  productList = [],
  selectedProducts = [],
  onRowClick,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMovementsPage",
  });
  return (
    <div className="max-h-[770px] rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("product_details")}
      </h3>

      {productList.length === 0 ? (
        <p className="text-sm text-gray-400">{t("no_products")}</p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-emerald-700/50">
          <table className="min-w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-emerald-600 text-xs uppercase text-white">
              <tr>
                {["name", "stock", "unit"].map((head, i) => (
                  <th
                    key={i}
                    className="border border-emerald-700 px-4 py-2 text-left"
                  >
                    {t(head)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {productList.map((product) => {
                const isSelected = selectedProducts.some(
                  (p) => p.part_id === product.id,
                );

                return (
                  <tr
                    key={product.id}
                    onClick={() => onRowClick(product)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? "bg-amber-600/30 text-gray-800 dark:text-emerald-100"
                        : "text-gray-900 hover:bg-emerald-800/20 dark:text-gray-400"
                    }`}
                  >
                    {/*<td className="border border-emerald-700 px-4 py-2">*/}
                    {/*  {product.batch_no || "-"}*/}
                    {/*</td>*/}
                    <td className="border border-emerald-700 px-4 py-2">
                      {product.productName}
                    </td>
                    {/* show stock */}
                    <td className="border border-emerald-700 px-4 py-2">
                      {product.stockList.reduce(
                        (sum, s) => sum + Number(s.closing),
                        0,
                      )}
                    </td>
                    <td className="border border-emerald-700 px-4 py-2">
                      {product.unitName}
                    </td>
                    {/*<td className="border border-emerald-700 px-4 py-2">*/}
                    {/*  {product.source || "-"}*/}
                    {/*</td>*/}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedProducts.length > 0 && (
        <div className="mt-4 text-sm text-emerald-400">
          ✅ {t("selected_count", { count: selectedProducts.length })}
        </div>
      )}
    </div>
  );
}
