import React from "react";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function FeulDetails({ row, selectedColumns, headers = [] }) {
  const { t } = useTranslation();
  const totalQty =
    row.details?.reduce((acc, item) => acc + Number(item.quantity || 0), 0) ||
    0;

  const totalCost =
    row.details?.reduce((acc, item) => acc + Number(item.totalCost || 0), 0) ||
    0;

  return (
    <tr>
      <td
        colSpan={headers.length || selectedColumns?.length || 1}
        className="p-2"
      >
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full border-collapse text-sm text-gray-700">
            {/* ================= HEADER ================= */}
            <thead className="bg-gray-100">
              <tr className="text-left">
                <th className="whitespace-nowrap px-2 py-1.5 font-semibold">
                  {t("fuelIssuePage.voucher")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 font-semibold">
                  {t("fuelIssuePage.product")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 font-semibold">
                  {t("fuelIssuePage.trip")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 text-right font-semibold">
                  {t("fuelIssuePage.qty")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 text-right font-semibold">
                  {t("fuelIssuePage.unit_price")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 text-right font-semibold">
                  {t("fuelIssuePage.total_cost")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 font-semibold">
                  {t("fuelIssuePage.date")}
                </th>

                <th className="whitespace-nowrap px-2 py-1.5 font-semibold">
                  {t("fuelIssuePage.driver")}
                </th>
              </tr>
            </thead>

            {/* ================= BODY ================= */}
            <tbody>
              {row.details?.length > 0 ? (
                row.details.map((item, index) => (
                  <tr
                    key={item.id || index}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-2 py-1.5">
                      {item.issueVoucher || "-"}
                    </td>

                    <td className="px-2 py-1.5">{item.product?.name || "-"}</td>

                    <td className="px-2 py-1.5">{item.trip?.title || "-"}</td>

                    <td className="whitespace-nowrap px-2 py-1.5 text-right">
                      {Number(item.quantity || 0).toFixed(2)}
                    </td>

                    <td className="whitespace-nowrap px-2 py-1.5 text-right">
                      {Number(item.unitPrice || 0).toFixed(2)}
                    </td>

                    <td className="whitespace-nowrap px-2 py-1.5 text-right font-medium">
                      {Number(item.totalCost || 0).toFixed(2)}
                    </td>

                    <td className="whitespace-nowrap px-2 py-1.5">
                      {formatDate(item.issueDate)}
                    </td>

                    <td className="px-2 py-1.5">{item.driver?.name || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-2 py-4 text-center text-gray-500"
                  >
                    {t("fuelIssuePage.no_details")}
                  </td>
                </tr>
              )}
            </tbody>

            {/* ================= FOOTER ================= */}
            <tfoot className="bg-gray-100 text-sm font-semibold text-gray-800">
              <tr className="border-t border-gray-300">
                <td colSpan={3} className="px-2 py-1.5">
                  {t("fuelIssuePage.total")}
                </td>

                <td className="whitespace-nowrap px-2 py-1.5 text-right">
                  {totalQty.toFixed(2)}
                </td>

                <td className="px-2 py-1.5 text-right">-</td>

                <td className="whitespace-nowrap px-2 py-1.5 text-right">
                  {totalCost.toFixed(2)}
                </td>

                <td
                  colSpan={2}
                  className="px-2 py-1.5 text-right text-xs font-medium"
                >
                  {row.summary?.totalRows || 0} {t("fuelIssuePage.records")}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </td>
    </tr>
  );
}
