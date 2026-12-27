import { useTranslation } from "react-i18next";
export default function RequestDetailsPrintTable({ item, selectedColumns }) {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage" });
  const totalQty = item.details.reduce(
    (sum, d) => sum + (d.requestedQty || 0),
    0,
  );
  const totalValue = item.details.reduce(
    (sum, d) => sum + (d.requestedQty || 0) * (d.estimatedUnitCost || 0),
    0,
  );

  return (
    <tr>
      <td
        colSpan={selectedColumns.length}
        className="border bg-gray-50 px-3 py-2"
      >
        <p className="mb-2 text-sm font-semibold">{t("view.stockRequestDetails")}</p>

        <table className="w-full border border-gray-300 text-xs">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">{t("details.product")}</th>
              <th className="border px-2 py-1">{t("view.requestFor")}</th>
              <th className="border px-2 py-1">{t("details.unit")}</th>
              <th className="border px-2 py-1">{t("view.requestedQty")}</th>
              <th className="border px-2 py-1">{t("view.approvedQty")}</th>
              <th className="border px-2 py-1">{t("view.issuedQty")}</th>
              <th className="border px-2 py-1">{t("details.unitCost")}</th>
              <th className="border px-2 py-1">{t("view.totalCost")}</th>
              <th className="border px-2 py-1">{t("table.status")}</th>
            </tr>
          </thead>

          <tbody>
            {item.details.map((d, i) => {
              const total = (d.requestedQty || 0) * (d.estimatedUnitCost || 0);

              return (
                <tr key={i}>
                  <td className="border px-2 py-1">
                    {d.product?.shortName || d.product?.productName}
                  </td>

                  <td className="border px-2 py-1 capitalize">
                    {d.requestForType}
                  </td>

                  <td className="border px-2 py-1">{d.unit?.name}</td>

                  <td className="border px-2 py-1 text-right">
                    {d.requestedQty}
                  </td>

                  <td className="border px-2 py-1 text-right">
                    {d.approvedQty}
                  </td>

                  <td className="border px-2 py-1 text-right">{d.issuedQty}</td>

                  <td className="border px-2 py-1 text-right">
                    {d.estimatedUnitCost}
                  </td>

                  <td className="border px-2 py-1 text-right">{total}</td>

                  <td className="border px-2 py-1 capitalize">{t(`statuses.${d.status}`, { defaultValue: d.status })}</td>
                </tr>
              );
            })}

            {/* TOTAL ROW */}
            <tr className="bg-gray-100 font-semibold">
              <td colSpan="3" className="border px-2 py-1 text-right">
                Total
              </td>

              <td className="border px-2 py-1 text-right">{totalQty}</td>

              <td colSpan="3"></td>

              <td className="border px-2 py-1 text-right">{totalValue}</td>

              <td></td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  );
}
