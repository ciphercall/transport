import React from "react";
import { useTranslation } from "react-i18next";

export default function ValidFuelGrandTotal({ data = [] }) {
  const { t } = useTranslation();
  const grandTotal = data.reduce(
    (acc, item) => {
      acc.totalRows += Number(item?.summary?.totalRows || 0);
      acc.totalQuantity += Number(item?.summary?.totalQuantity || 0);
      acc.totalCost += Number(item?.summary?.totalCost || 0);

      return acc;
    },
    {
      totalRows: 0,
      totalQuantity: 0,
      totalCost: 0,
    },
  );

  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full border-collapse text-sm">
        <tfoot className="bg-gray-100 text-gray-800">
          <tr className="border-t border-gray-300 font-semibold">
            <td className="px-3 py-2">{t("fuelIssuePage.grand_total")}</td>

            <td className="px-3 py-2 text-right">
              {grandTotal.totalRows} {t("fuelIssuePage.records")}
            </td>

            <td className="px-3 py-2 text-right">
              {t("fuelIssuePage.qty")}: {grandTotal.totalQuantity.toFixed(2)}
            </td>

            <td className="px-3 py-2 text-right">
              {t("fuelIssuePage.cost")}: {grandTotal.totalCost.toFixed(2)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
