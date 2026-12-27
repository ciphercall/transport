import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function GrandTotal({ data = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "itemStocksPage" });
  // Calculate grand total using useMemo
  const grandTotal = useMemo(() => {
    return data?.reduce((sum, item) => {
      // Convert estimated_cost string to number safely
      return sum + parseFloat(item.estimated_cost || 0);
    }, 0);
  }, [data]);

  return (
    <div className="mt-6 overflow-x-auto border">
      <table className="min-w-full text-sm">
        <tbody>
          <tr className="bg-gray-200">
            <td className="border border-gray-300 px-4 py-3 text-right text-xl font-semibold">
              {t("grand_total")}
            </td>
            <td className="border border-gray-300 px-4 py-3 text-right text-xl font-semibold">
              ৳ {grandTotal.toLocaleString()}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
