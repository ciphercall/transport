import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function FuelGrandTotal({ data = [] }) {
  const { t } = useTranslation();
  // Calculate totals grouped by fuel_name
  const totals = useMemo(() => {
    const fuelTotals = {};
    let grand = 0;

    data.forEach((item) => {
      const fuelName = item.product?.productName || item.fuel?.fuel_name || t("fuelIssuePage.unknown");
      const quantity = parseFloat(item.quantity || 0);
      const unitPrice = parseFloat(item.unit_price || 0);
      const totalCost = parseFloat(item.total_cost || 0);

      if (!fuelTotals[fuelName]) {
        fuelTotals[fuelName] = { quantity: 0, unitPrice: 0, totalCost: 0 };
      }

      fuelTotals[fuelName].quantity += quantity;
      fuelTotals[fuelName].unitPrice += unitPrice; // Optional: average may make more sense
      fuelTotals[fuelName].totalCost += totalCost;

      grand += totalCost;
    });

    return { fuelTotals, grand };
  }, [data, t]);

  return (
    <div className="mt-6">
      <div></div>
      <table className="min-w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-3 py-2 text-left">{t("fuelIssuePage.fuel_name")}</th>
            <th className="border px-3 py-2 text-right">{t("fuelIssuePage.quantity")}</th>
            <th className="border px-3 py-2 text-right">{t("fuelIssuePage.total_cost")}</th>
          </tr>
        </thead>

        <tbody>
          {Object.entries(totals.fuelTotals).map(([fuelName, info], index) => (
            <tr
              key={fuelName}
              className={index % 2 === 0 ? "bg-gray-50" : "bg-gray-100"}
            >
              <td className="border px-3 py-1.5 font-semibold">{fuelName}</td>
              <td className="border px-3 py-1.5 text-right">
                {info.quantity.toFixed(2)}
              </td>
              <td className="border px-3 py-1.5 text-right">
                {info.totalCost.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>

        <tfoot>
          <tr className="bg-gray-300">
            <td
              className="border px-3 py-2 text-right font-semibold"
              colSpan={2}
            >
              {t("fuelIssuePage.grand_total")}
            </td>
            <td className="border px-3 py-2 text-right font-semibold">
              {totals.grand.toFixed(2)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
