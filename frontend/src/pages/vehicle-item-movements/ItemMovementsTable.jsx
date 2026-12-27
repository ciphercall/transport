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

export default function ItemMovementsTable({
  data = [],
  handleAction,
  setShow,
  poweredBy,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "itemMovementsPage",
  });
  const [openRow, setOpenRow] = useState(null);

  const headers = [
    { key: "action", width: "w-[60px]" },
    { key: "status", width: "min-w-[120px]" },
    { key: "company", width: "min-w-[120px]" },
    { key: "maintenance_job", width: "min-w-[100px]" },
    { key: "vehicle", width: "min-w-[100px]" },
    { key: "module", width: "min-w-[100px]" },
    { key: "trx_type", width: "min-w-[100px]" },
    { key: "trx_code", width: "min-w-[100px]" },
    { key: "performed_by", width: "min-w-[150px]" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <TABLE>
        <THEAD>
          <HTR>
            {headers.map((header) => (
              <TH key={header.key} className={header.width}>
                {t(header.key)}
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
                        {t(row.status, { defaultValue: row.status })}
                      </span>
                    </TD>
                    <TD>{row.company?.nameEn || "-"}</TD>
                    <TD>{row.maintenanceJob?.job_title || "-"}</TD>
                    <TD>
                      {row.fromVehicle?.tVehicleNo || "-"}
                      {" -> "}
                      {row.toVehicle?.tVehicleNo || "-"}
                    </TD>

                    <TD>{row.module || "-"}</TD>
                    <TD>{row.trxType || "-"}</TD>
                    <TD>{row.trxCode || "-"}</TD>
                    {/*<TD>*/}
                    {/*  {row.totals?.totalQty || "-"}*/}
                    {/*  {" x "}*/}
                    {/*  {row.totals?.totalAmount || "-"} {" = "}*/}
                    {/*  {row.totals?.totalQty * row.totals?.totalAmount || "-"}*/}
                    {/*</TD>*/}

                    <TD>{row?.approvedBy?.name || "-"}</TD>
                  </BTR>

                  {/* Expanded Row */}
                  {isOpen && row.details?.length > 0 && (
                    <tr className="bg-gray-50 transition-all duration-300 dark:bg-gray-800/40">
                      <td colSpan={headers.length} className="p-3">
                        <div className="overflow-x-auto rounded-md border border-gray-200 dark:border-gray-700">
                          <table className="min-w-full text-sm">
                            <thead>
                              <tr className="bg-gray-100 text-left dark:bg-gray-700/40">
                                <th className="px-3 py-2">{t("product")}</th>
                                <th className="px-3 py-2">{t("part_type")}</th>
                                <th className="px-3 py-2">{t("quantity")}</th>
                                <th className="px-3 py-2">{t("unit_price")}</th>
                                <th className="px-3 py-2">
                                  {t("total_amount")}
                                </th>
                                <th className="px-3 py-2">{t("note")}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.details.map((item) => (
                                <tr
                                  key={item.id}
                                  className="border-b border-gray-200 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700/40"
                                >
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item?.product?.shortName}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item?.part_type}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item?.qty}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item?.unit_cost}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item?.total_cost}
                                  </td>
                                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                                    {item?.remarks || "-"}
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
