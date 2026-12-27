import React, { useMemo, useState } from "react";
import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi.jsx";
import { ChevronRightIcon } from "@heroicons/react/16/solid";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function ValidReportTable({ data = [] }) {
  const { t } = useTranslation();
  const [openRow, setOpenRow] = useState(null);

  //
  const groupBy = data?.[0]?.groupBy?.toLowerCase() || "vehicle";

  const groupLabelMap = {
    vehicle: t("fuelIssuePage.vehicle"),
    product: t("fuelIssuePage.product"),
    station: t("fuelIssuePage.station"),
    trip: t("fuelIssuePage.trip"),
    driver: t("fuelIssuePage.driver"),
  };

  const groupLabelTitle = groupLabelMap[groupBy] || t("fuelIssuePage.group_value");
  //

  const headers = [
    { label: t("fuelIssuePage.action"), width: "w-[60px]" },
    { label: t("fuelIssuePage.group_by"), width: "min-w-[120px]" },
    // { label: "Vehicle", width: "min-w-[120px]" },
    { label: groupLabelTitle, width: "min-w-[120px]" },
    { label: t("fuelIssuePage.trip_status"), width: "min-w-[120px]" },
    { label: t("fuelIssuePage.odometer"), width: "min-w-[120px]" },
    { label: t("fuelIssuePage.s_kmpl"), width: "min-w-[120px]" },
    { label: t("fuelIssuePage.kmpl"), width: "min-w-[120px]" },
    { label: t("fuelIssuePage.total_rows"), width: "min-w-[120px]" },
    { label: t("fuelIssuePage.total_quantity"), width: "min-w-[140px]" },
    { label: t("fuelIssuePage.total_cost"), width: "min-w-[140px]" },
    { label: t("fuelIssuePage.avg_unit_price"), width: "min-w-[140px]" },
  ];

  // ================= GROUP TOTALS =================
  const totalQty = useMemo(
    () =>
      data?.reduce((acc, row) => acc + (row.summary?.totalQuantity || 0), 0),
    [data],
  );

  const totalCost = useMemo(
    () => data?.reduce((acc, row) => acc + (row.summary?.totalCost || 0), 0),
    [data],
  );

  const totalAvgUnitPrice = totalQty ? totalCost / totalQty : 0;

  // ================= DETAILS TOTALS =================
  const totalQtyDetails = useMemo(
    () =>
      data?.reduce(
        (acc, row) =>
          acc +
          (row.details?.reduce(
            (dAcc, item) => dAcc + (item.quantity || 0),
            0,
          ) || 0),
        0,
      ),
    [data],
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <TABLE>
        {/* ================= HEADER ================= */}
        <THEAD>
          <HTR>
            {headers.map((h) => (
              <TH key={h.label} className={h.width}>
                {h.label}
              </TH>
            ))}
          </HTR>
        </THEAD>

        {/* ================= BODY ================= */}
        <TBODY>
          {data?.length > 0 ? (
            data.map((row) => {
              const isOpen = openRow === row.groupKey;

              return (
                <React.Fragment key={row.groupKey}>
                  <BTR>
                    <TD>
                      <ChevronRightIcon
                        onClick={() => setOpenRow(isOpen ? null : row.groupKey)}
                        className={`h-6 w-6 cursor-pointer text-amber-500 transition-transform ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </TD>

                    <TD>{t("fuelIssuePage." + row.groupBy?.toLowerCase(), { defaultValue: row.groupBy })}</TD>
                    <TD>{row.groupLabel}</TD>
                    <TD>{row?.summary?.statusText}</TD>
                    <TD>{row.summary?.totalOdometer}km</TD>
                    <TD>{row.summary?.standardKmplText}</TD>
                    <TD>{row.summary?.kmpl}</TD>
                    <TD>{row.summary?.totalRows}</TD>
                    <TD>{row.summary?.totalQuantity}</TD>
                    <TD>{row.summary?.totalCost}</TD>
                    <TD>{row.summary?.avgUnitPrice}</TD>
                  </BTR>

                  {/* DETAILS */}
                  {isOpen && (
                    <tr className="bg-gray-50 dark:bg-gray-800/40">
                      <td colSpan={headers.length} className="p-3">
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="bg-gray-100 text-left dark:bg-gray-700">
                              <th className="px-3 py-2">{t("fuelIssuePage.voucher")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.product")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.trip")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.qty")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.unit_price")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.total_cost")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.date")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.driver")}</th>
                              <th className="px-3 py-2">{t("fuelIssuePage.status")}</th>
                            </tr>
                          </thead>

                          <tbody>
                            {row.details?.map((item) => (
                              <tr
                                key={item.id}
                                className="border-b dark:border-gray-700"
                              >
                                <td className="px-3 py-2">
                                  {item.issueVoucher}
                                </td>
                                <td className="px-3 py-2">
                                  {item.product?.name}
                                </td>
                                <td className="px-3 py-2">
                                  {item.trip?.title}
                                </td>
                                <td className="px-3 py-2">{item.quantity}</td>
                                <td className="px-3 py-2">{item.unitPrice}</td>
                                <td className="px-3 py-2">{item.totalCost}</td>
                                <td className="px-3 py-2">
                                  {formatDate(item.issueDate)}
                                </td>
                                <td className="px-3 py-2">
                                  {item.driver?.name || "-"}
                                </td>
                                <td className="px-3 py-2">{t("fuelIssuePage." + item.status?.toLowerCase(), { defaultValue: item.status })}</td>
                              </tr>
                            ))}
                          </tbody>

                          {/* ================= DETAILS FOOTER ================= */}
                          <tfoot className="bg-gray-200 text-sm font-semibold dark:bg-gray-900">
                            <tr>
                              <td className="px-3 py-2" colSpan={3}>
                                {t("fuelIssuePage.total")}
                              </td>

                              <td className="px-3 py-2">
                                {row.details?.reduce(
                                  (acc, item) => acc + (item.quantity || 0),
                                  0,
                                )}
                              </td>

                              <td className="px-3 py-2">-</td>

                              <td className="px-3 py-2">
                                {row.details?.reduce(
                                  (acc, item) => acc + (item.totalCost || 0),
                                  0,
                                )}
                              </td>

                              <td
                                colSpan={3}
                                className="px-3 py-2 text-right text-gray-500"
                              >
                                {t("fuelIssuePage.group_summary")}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })
          ) : (
            <BTR>
              <TD colSpan={headers.length} className="text-center">
                {t("fuelIssuePage.no_data")}
              </TD>
            </BTR>
          )}
        </TBODY>

        {/* ================= FOOTER TOTALS ================= */}
        <tfoot className="bg-gray-100 text-sm dark:bg-gray-800">
          <tr>
            <td className="px-3 py-2 font-semibold" colSpan={8}>
              {t("fuelIssuePage.total")}
            </td>

            <td className="px-3 py-2 font-semibold">{totalQty.toFixed(2)}</td>

            <td className="px-3 py-2 font-semibold">{totalCost.toFixed(2)}</td>

            <td className="px-3 py-2 font-semibold">
              {totalAvgUnitPrice.toFixed(2)}
            </td>
          </tr>
        </tfoot>
      </TABLE>
    </div>
  );
}
