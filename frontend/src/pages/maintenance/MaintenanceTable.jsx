import React, { useState } from "react";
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
import { ChevronRightIcon } from "@heroicons/react/16/solid";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";
import { sectorCodeOf, sectorLabel } from "@/services/SectorService.js";

/**
 * `Name (code)` for a maintenance row — accepts a sector object, an already
 * formatted sector label, or the flat `sectorName` / `sectorCode` pair.
 * `sectorCode` is read-only (assigned by HRM sync) and never re-derived.
 */
const sectorText = (row) => {
  const raw = row?.sector;
  const isObject = raw && typeof raw === "object";

  const name = String(
    (isObject ? (raw?.name ?? raw?.sectorName) : raw) ??
      row?.sectorName ??
      row?.sector_name ??
      "",
  ).trim();

  const code = sectorCodeOf({
    sectorCode:
      (isObject ? (raw?.sectorCode ?? raw?.code) : null) ??
      row?.sectorCode ??
      row?.sector_code,
  });

  if (code === "" || name.includes(`(${code})`)) {
    return sectorLabel(name, "-");
  }

  return `${name} (${code})`;
};

export default function MaintenanceTable({ data = [], handleAction }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "maintenanceList",
  });
  const [openRow, setOpenRow] = useState(null);

  const headers = [
    { label: t("action"), width: "w-[60px]" },
    { label: t("status"), width: "min-w-[120px]" },
    { label: t("job_no_date"), width: "min-w-[100px]" },
    { label: t("vehicle_driver_mechanic"), width: "min-w-[100px]" },
    { label: t("sector_workshop"), width: "min-w-[100px]" },
    { label: t("job_issue_type"), width: "min-w-[100px]" },
    { label: t("job_date"), width: "min-w-[130px]" },
    { label: t("product_info"), width: "min-w-[130px]" },
    { label: t("grand_total"), width: "min-w-[100px]" },
    { label: t("performed_by"), width: "min-w-[150px]" },
    { label: t("created_approved_by"), width: "min-w-[120px]" },
  ];

  console.log(data);
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 scrollbar-thin dark:border-gray-700">
      <TABLE>
        <THEAD>
          <HTR>
            {headers.map((header) => (
              <TH key={header.label} className={header.width}>
                {header.label}
              </TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data?.length > 0 ? (
            data.map((row) => {
              const color = statusColors[row.status] || {
                bg: "bg-gray-500/10 dark:bg-gray-800",
                text: "text-gray-700 dark:text-gray-300",
                ring: "ring-1 ring-gray-500/20",
              };

              const isOpen = openRow === row.id;

              return (
                <React.Fragment key={row.id}>
                  <BTR>
                    {/* Action */}
                    <TD>
                      <div className="flex items-center gap-2">
                        <SimpleMenu
                          handleAction={handleAction}
                          actions={actions}
                          id={row}
                          DropClassName="left-0"
                        />
                        <ChevronRightIcon
                          onClick={() => setOpenRow(isOpen ? null : row.id)}
                          className={`h-6 w-6 cursor-pointer rounded-full p-0.5 text-amber-500 transition-transform duration-300 ${
                            isOpen ? "rotate-90" : "rotate-0"
                          } hover:bg-gray-500/50`}
                        />
                      </div>
                    </TD>

                    {/* Status */}
                    <TD className="text-center">
                      <span
                        className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${color.bg} ${color.text} ${color.ring}`}
                      >
                        {t(`status_${row.status}`, {
                          defaultValue: row.status,
                        })}
                      </span>
                    </TD>
                    <TD>
                      <p>
                        {" "}
                        <strong>{t("no")}:</strong> {row.job_no || "-"}
                      </p>
                      <p>
                        {" "}
                        <strong>{t("date")}:</strong>{" "}
                        {formatDate(row.job_date) || "-"}
                      </p>
                    </TD>
                    <TD>
                      <div className={"flex flex-col gap-1"}>
                        <p>
                          {" "}
                          <strong>{t("vehicle_short")}:</strong>{" "}
                          {row.vehicle?.tVehicleNo || "-"}
                        </p>
                        <p>
                          {" "}
                          <strong>{t("plate")}:</strong>{" "}
                          {row.vehicle?.numberPlate || "-"}
                        </p>
                        <p>
                          {t("odometer_short")}:{" "}
                          {Number(row?.maintenanceOdometer).toLocaleString() ||
                            "-"}
                        </p>

                        <p>
                          {" "}
                          <strong>{t("driver_short")}:</strong>{" "}
                          {row.driver?.employeeName || "-"}
                        </p>
                        <p>
                          {" "}
                          <strong>{t("mechanic_short")}:</strong>{" "}
                          {row.employee?.employeeName || "-"}
                        </p>
                      </div>
                    </TD>
                    <TD>
                      {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
                      {sectorText(row)} [{row?.workshop?.workshop_name}]
                    </TD>
                    <TD>
                      <p className="font-bold capitalize text-amber-600">
                        {" "}
                        {row.job_type || "-"}{" "}
                      </p>
                      <div className="mt-1">
                        {row?.issueType?.length
                          ? row.issueType.map((e) => (
                              <div key={e.id || e.code}>
                                {e.name} [{e.code}]
                              </div>
                            ))
                          : "-"}
                      </div>
                    </TD>

                    <TD> {formatDate(row.job_date) || "-"}</TD>
                    <TD>
                      {row.details?.length ? (
                        <ul className="list-disc space-y-1 pl-4">
                          {row.details.map((item, i) => (
                            <li key={i}>
                              <span>{item.part_name}</span> -{" "}
                              <span className="font-medium text-amber-500">
                                {item.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        "-"
                      )}
                    </TD>

                    <TD>{row.grand_total || "-"}</TD>
                    <TD>{row.vendor?.tradeName || "-"}</TD>
                    <TD>
                      <p>C:{row.cr_by || "-"}</p>
                      <p>A:{row.app_by || "-"}</p>
                    </TD>
                  </BTR>

                  {/* Expanded Row */}
                  {isOpen && row.details?.length > 0 && (
                    <tr className="bg-gray-50 transition-all duration-300 dark:bg-gray-800/40">
                      <td colSpan={headers.length} className="p-3">
                        <div className="overflow-x-auto rounded-md border border-gray-200 dark:border-gray-700">
                          <table className="min-w-full text-sm">
                            <thead>
                              <tr className="bg-gray-100 text-left dark:bg-gray-700/40">
                                <th className="px-3 py-2">{t("part_name")}</th>
                                <th className="px-3 py-2">{t("type")}</th>
                                <th className="px-3 py-2">{t("unit")}</th>
                                <th className="px-3 py-2">{t("quantity")}</th>
                                <th className="px-3 py-2">{t("batch_no")}</th>
                                <th className="px-3 py-2">{t("unit_price")}</th>
                                <th className="px-3 py-2">
                                  {t("total_price")}
                                </th>
                                <th className="px-3 py-2">{t("source")}</th>
                                <th className="px-3 py-2">{t("warranty")}</th>
                                <th className="px-3 py-2">{t("remarks")}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.details.map((item) => (
                                <tr
                                  key={item.id}
                                  className="border-b border-gray-200 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700/40"
                                >
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.part_name}
                                    {!!item.serial_no?.length && (
                                      <span className="text-gray-500 dark:text-slate-200">
                                        {" "}
                                        [
                                        {Array.isArray(item.serial_no)
                                          ? item.serial_no.join(", ")
                                          : item.serial_no}
                                        ]
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.part_type}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.unit}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.quantity}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.batch_no}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.unit_price}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.total_price}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.source}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.is_warranty
                                      ? t("yes")
                                      : t("no_value")}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item.remarks}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })
          ) : (
            <BTR>
              <TD
                colSpan={headers.length}
                className="text-center text-gray-500"
              >
                {t("no_data")}
              </TD>
            </BTR>
          )}
        </TBODY>
      </TABLE>
    </div>
  );
}
