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
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

export default function ItemMovementsTable({
  data = [],
  handleAction,
  setShow,
  poweredBy,
}) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "productStoreRequestPage" });
  const [openRow, setOpenRow] = useState(null);

  const headers = [
    { label: t("table.action"), width: "w-[60px]" },
    { label: t("table.reqNo"), width: "min-w-[120px]" },
    { label: t("table.status"), width: "min-w-[100px]" },
    { label: t("table.company"), width: "min-w-[150px]" },
    { label: t("table.sector"), width: "min-w-[150px]" },
    { label: t("table.department"), width: "min-w-[150px]" },
    { label: t("table.vehicle"), width: "min-w-[100px]" },
    { label: t("table.job"), width: "min-w-[150px]" },
    { label: t("table.source"), width: "min-w-[150px]" },
    { label: t("table.destination"), width: "min-w-[150px]" },
    { label: t("table.requestType"), width: "min-w-[120px]" },
    { label: t("table.priority"), width: "min-w-[100px]" },
    { label: t("table.requestDate"), width: "min-w-[120px]" },
    { label: t("table.neededBy"), width: "min-w-[120px]" },
    { label: t("table.requestedBy"), width: "min-w-[150px]" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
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

              const totals = row.details.reduce(
                (acc, item) => {
                  acc.requested += item?.requestedQty || 0;
                  acc.approved += item?.approvedQty || 0;
                  acc.stock += item.stockOnHandAtRequest || 0;
                  acc.issued += item?.issuedQty || 0;
                  acc.pending += item?.pendingQty || 0;
                  acc.unitCostTotal += item.estimatedUnitCost || 0;
                  acc.amount +=
                    (item?.requestedQty || 0) * (item?.estimatedUnitCost || 0);
                  return acc;
                },
                {
                  requested: 0,
                  approved: 0,
                  issued: 0,
                  pending: 0,
                  stock: 0,
                  amount: 0,
                  unitCostTotal: 0,
                },
              );

              return (
                <React.Fragment key={row.id}>
                  <BTR>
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
                            isOpen ? "rotate-90" : ""
                          } hover:bg-gray-500/50`}
                        />
                      </div>
                    </TD>

                    <TD>{row?.reqNo}</TD>

                    <TD>
                      <span
                        className={`inline-flex items-center capitalize justify-center rounded-full px-2 py-1 text-xs font-semibold ${color.bg} ${color.text} ${color.ring}`}
                      >
                        {t(`statuses.${row?.status}`, { defaultValue: row?.status })}
                      </span>
                    </TD>

                    <TD>{(i18n.resolvedLanguage === "bn" ? row?.company?.nameBn : row?.company?.nameEn) || row?.company?.nameEn || "-"}</TD>
                    {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
                    <TD>{sectorLabel(row?.sector, "-")}</TD>
                    <TD>{row?.department?.name || "-"}</TD>
                    <TD>{row?.vehicle?.tVehicleNo || "-"}</TD>
                    <TD>{row?.maintenanceJob?.job_title || "-"}</TD>

                    <TD>{row?.srcWarehouse?.name || "-"}</TD>
                    <TD>{row?.desWarehouse?.name || "-"}</TD>

                    <TD>{row?.requestType}</TD>
                    <TD>{row?.priority}</TD>

                    <TD>{row?.requestDate}</TD>
                    <TD>{row?.neededByDate}</TD>

                    <TD>{row?.requested_by}</TD>
                  </BTR>

                  {/* Expanded Row */}
                  {isOpen && row.details?.length > 0 && (
                    <tr className="bg-gray-50 transition-all duration-300 dark:bg-gray-800/40">
                      <td colSpan={headers.length} className="p-3">
                        <div className="overflow-x-auto rounded-md border border-gray-200 dark:border-gray-700">
                          <table className="min-w-full text-sm">
                            <thead>
                              <tr className="bg-gray-100 text-left dark:bg-gray-700/40">
                                <th className="px-3 py-2">{t("details.product")}</th>
                                <th className="px-3 py-2">{t("details.unit")}</th>
                                <th className="px-3 py-2">{t("details.requested")}</th>
                                <th className="px-3 py-2">{t("details.approved")}</th>
                                <th className="px-3 py-2">{t("details.issued")}</th>
                                <th className="px-3 py-2">{t("details.pending")}</th>
                                <th className="px-3 py-2">{t("details.stock")}</th>
                                <th className="px-3 py-2">{t("details.unitCost")}</th>
                                <th className="px-3 py-2">{t("details.total")}</th>
                                <th className="px-3 py-2">{t("details.serial")}</th>
                                <th className="px-3 py-2">{t("details.batch")}</th>
                                <th className="px-3 py-2">{t("details.reason")}</th>
                                <th className="px-3 py-2">{t("details.technicalNote")}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.details.map((item) => (
                                <tr
                                  key={item.id}
                                  className="border-b border-gray-200 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700/40"
                                >
                                  <td className="px-3 py-2">
                                    {item.product?.shortName}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.unit?.name}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.requestedQty}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.approvedQty}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.issuedQty}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.pendingQty}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.stockOnHandAtRequest}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.estimatedUnitCost}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.requestedQty * item.estimatedUnitCost}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.isSerialRequired ? t("yes") : t("no")}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.isBatchRequired ? t("yes") : t("no")}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.reasonNote}
                                  </td>
                                  <td className="px-3 py-2">
                                    {item.technicalNote}
                                  </td>
                                </tr>
                              ))}
                            </tbody>

                            <tfoot className="bg-gray-100 font-semibold dark:bg-gray-700/40">
                              <tr>
                                <td className="px-3 py-2">{t("details.total")}</td>
                                <td></td>

                                <td className="px-3 py-2">
                                  {totals.requested}
                                </td>
                                <td className="px-3 py-2">{totals.approved}</td>
                                <td className="px-3 py-2">{totals.issued}</td>
                                <td className="px-3 py-2">{totals.pending}</td>
                                <td className="px-3 py-2">{totals.stock}</td>
                                <td className="px-3 py-2">
                                  {totals?.unitCostTotal}
                                </td>

                                <td className="px-3 py-2">{totals.amount}</td>

                                <td colSpan="4"></td>
                              </tr>
                            </tfoot>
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
                {t("noData")}
              </TD>
            </BTR>
          )}
        </TBODY>
      </TABLE>
    </div>
  );
}
