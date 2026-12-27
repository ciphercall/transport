import React from "react";
import { actions } from "./action";
import statusColors from "@/utils/statusColors";
import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi.jsx";
import SimpleMenu from "@/pages/Trips/model/Menu.jsx";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

export default function FuelTable({ data = [], handleAction, type }) {
  const { t } = useTranslation();
  // ✅ Single source for widths
  const headers = [
    { key: "act", label: t("fuelIssuePage.action"), width: "70px" },
    { key: "status", label: t("fuelIssuePage.status"), width: "100px" },
    { key: "sector", label: t("fuelIssuePage.sector"), width: "140px" },
    { key: "issue_type", label: t("fuelIssuePage.issue_type"), width: "140px" },
    { key: "trip", label: t("fuelIssuePage.trip"), width: "260px" },
    { key: "vehicle", label: t("fuelIssuePage.vehicle_no"), width: "160px" },
    { key: "voucher", label: t("fuelIssuePage.voucher_no"), width: "140px" },
    { key: "issue_date", label: t("fuelIssuePage.issue_date"), width: "130px" },
    { key: "quantity", label: t("fuelIssuePage.quantity"), width: "100px" },
    { key: "unit_price", label: t("fuelIssuePage.unit_price"), width: "120px" },
    { key: "total_cost", label: t("fuelIssuePage.total_cost"), width: "120px" },
    { key: "odometer", label: t("fuelIssuePage.odometer"), width: "120px" },
    { key: "employee", label: t("fuelIssuePage.employee"), width: "180px" },
    { key: "remarks", label: t("fuelIssuePage.remarks"), width: "250px" },
  ];

  // =========================================================================
  // Get Width Style
  // =========================================================================
  const getWidthStyle = (key) => {
    const header = headers.find((h) => h.key === key);

    return {
      width: header?.width,
      minWidth: header?.width,
      maxWidth: header?.width,
    };
  };

  // =========================================================================
  // Get Totals
  // =========================================================================
  const totals = data.reduce(
    (acc, row) => {
      acc.quantity += parseFloat(row.quantity || 0);
      acc.total_cost += parseFloat(row.total_cost || 0);

      return acc;
    },
    {
      quantity: 0,
      total_cost: 0,
    },
  );

  // =========================================================================
  // Format Text
  // =========================================================================
  const formatText = (text) =>
    text?.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <TABLE className="min-w-max table-fixed border-collapse">
        {/* HEADER */}
        <THEAD>
          <HTR>
            {headers.map((header) => (
              <TH
                key={header.key}
                style={getWidthStyle(header.key)}
                className="break-words px-3 py-2 text-left"
              >
                {header.label}
              </TH>
            ))}
          </HTR>
        </THEAD>

        {/* BODY */}
        <TBODY>
          {data?.length > 0 ? (
            data.map((row) => {
              const color = statusColors[row.status] || {
                bg: "bg-gray-500/10 dark:bg-gray-800",
                text: "text-gray-700 dark:text-gray-300",
                ring: "ring-1 ring-gray-500/20",
              };

              return (
                <BTR key={row.id}>
                  <TD style={getWidthStyle("act")}>
                    <SimpleMenu
                      handleAction={handleAction}
                      actions={actions}
                      id={row}
                      DropClassName="left-0"
                    />
                  </TD>

                  <TD style={getWidthStyle("status")} className="text-center">
                    <span
                      className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${color.bg} ${color.text} ${color.ring}`}
                    >
                      {t("fuelIssuePage." + row.status, { defaultValue: row.status })}
                    </span>
                  </TD>

                  <TD
                    style={getWidthStyle("sector")}
                    className="whitespace-normal break-words"
                  >
                    {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
                    {sectorLabel(row.sector, "-")}
                  </TD>

                  <TD
                    style={getWidthStyle("issue_type")}
                    className="whitespace-normal break-words"
                  >
                    {formatText(row.issue_type) || "-"}
                  </TD>

                  <TD
                    style={getWidthStyle("trip")}
                    className="whitespace-normal text-wrap break-words"
                  >
                    {row.trip?.trip_code ? (
                      <>
                        [{row.trip.trip_code}] {row.trip?.tripTitle}
                      </>
                    ) : (
                      formatText(row.issue_type) || "-"
                    )}
                  </TD>

                  <TD
                    style={getWidthStyle("vehicle")}
                    className="whitespace-normal break-words"
                  >
                    {row.vehicle?.tVehicleNo || "-"}{" "}
                    {row.vehicle?.numberPlate || ""}
                  </TD>

                  <TD style={getWidthStyle("voucher")}>
                    {row.issue_voucher || "-"}
                  </TD>

                  <TD style={getWidthStyle("issue_date")}>
                    {formatDate(row.issue_date) || "-"}
                  </TD>

                  <TD style={getWidthStyle("quantity")}>
                    {row.quantity || "-"}
                  </TD>

                  <TD style={getWidthStyle("unit_price")}>
                    ৳{row.unit_price || "-"}
                  </TD>

                  <TD style={getWidthStyle("total_cost")}>
                    ৳{row.total_cost || "-"}
                  </TD>

                  <TD style={getWidthStyle("odometer")}>
                    {row.odometer || "-"}
                  </TD>

                  <TD
                    style={getWidthStyle("employee")}
                    className="whitespace-normal text-wrap break-words"
                  >
                    {row.employee?.employeeName || "-"}
                  </TD>

                  <TD
                    style={getWidthStyle("remarks")}
                    className="text-wrap break-words"
                  >
                    {row.remarks || "-"}
                  </TD>
                </BTR>
              );
            })
          ) : (
            <BTR>
              <TD
                colSpan={headers.length}
                className="py-4 text-center text-gray-500"
              >
                {t("fuelIssuePage.no_data")}
              </TD>
            </BTR>
          )}
        </TBODY>

        {/* FOOTER */}
        <tfoot>
          <HTR className="bg-gray-100 font-semibold dark:bg-gray-800">
            <TD colSpan={8} className="text-left">
              {t("fuelIssuePage.page_total")}:
            </TD>

            <TD>{totals.quantity.toFixed(2)}L</TD>

            <TD></TD>

            <TD>{totals.total_cost.toFixed(2)}৳</TD>

            <TD></TD>

            <TD></TD>

            <TD></TD>
          </HTR>
        </tfoot>
      </TABLE>
    </div>
  );
}
