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

export default function KmplTable({
  data = [],
  handleAction,
  setShow,
  poweredBy,
}) {
  const { t } = useTranslation();
  const [openRow, setOpenRow] = useState(null);

  const headers = [
    { label: t("kmplPage.action"), width: "w-[60px]" },
    { label: t("kmplPage.status"), width: "min-w-[120px]" },
    { label: t("kmplPage.vehicleNo"), width: "min-w-[100px]" },
    { label: t("kmplPage.fuelInfo"), width: "min-w-[120px]" },
    { label: t("kmplPage.recordDate"), width: "min-w-[130px]" },
    { label: t("kmplPage.employee"), width: "min-w-[150px]" },
    { label: t("kmplPage.remarks"), width: "min-w-[120px]" },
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

              return (
                <React.Fragment key={row.id}>
                  <BTR>
                    {/* ACTION */}
                    <TD>
                      <div className="flex select-none items-center justify-center gap-2">
                        <SimpleMenu
                          handleAction={handleAction}
                          actions={actions}
                          id={row}
                          DropClassName="left-0"
                        />

                        {/*<ChevronRightIcon*/}
                        {/*  onClick={() => setOpenRow(isOpen ? null : row.id)}*/}
                        {/*  className={`h-6 w-6 cursor-pointer select-none rounded-full p-0.5 text-amber-500 transition-transform duration-300 ${*/}
                        {/*    isOpen ? "rotate-90" : "rotate-0"*/}
                        {/*  } hover:bg-gray-500/50`}*/}
                        {/*/>*/}
                      </div>
                    </TD>

                    {/* STATUS */}
                    <TD className="text-center">
                      <span
                        className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold capitalize ${color.bg} ${color.text} ${color.ring}`}
                      >
                        {t("kmplPage." + row.status, {
                          defaultValue: row.status,
                        })}
                      </span>
                    </TD>
                    <TD>{row.vehicle?.tVehicleNo || "-"}</TD>
                    <TD>
                      {row.details?.map((item, i) => (
                        <p className="capitalize" key={i}>
                          {item.fuel_type} -{" "}
                          {Number(item.standard_kmpl).toFixed(2)}
                        </p>
                      ))}
                    </TD>

                    {/* NEW KMPL FIELDS */}
                    <TD>
                      {/* {row.record_date ? row.record_date.split("T")[0] : "-"} */}
                      {formatDate(row.record_date) || "-"}
                    </TD>
                    <TD>{row.employee?.employeeName || "-"}</TD>
                    <TD>{row.remarks || "-"}</TD>
                  </BTR>

                  {/* EXPANDED ROW — UPDATED TO KMPL DETAILS */}
                  {/*{isOpen && row.details?.length > 0 && (*/}
                  {/*  <tr className="bg-gray-50 transition-all duration-300 dark:bg-gray-800/40">*/}
                  {/*    <td colSpan={headers.length} className="p-3">*/}
                  {/*      <div className="overflow-x-auto rounded-md border border-gray-200 dark:border-gray-700">*/}
                  {/*        <table className="min-w-full text-sm">*/}
                  {/*          <thead>*/}
                  {/*            <tr className="bg-gray-100 text-left dark:bg-gray-700/40">*/}
                  {/*              <th className="px-3 py-2">Fuel Type</th>*/}
                  {/*              <th className="px-3 py-2">Standard KMPL</th>*/}
                  {/*              <th className="px-3 py-2">Active?</th>*/}
                  {/*              <th className="px-3 py-2">Created At</th>*/}
                  {/*            </tr>*/}
                  {/*          </thead>*/}

                  {/*          <tbody>*/}
                  {/*            {row.details.map((item) => (*/}
                  {/*              <tr*/}
                  {/*                key={item.id}*/}
                  {/*                className="border-b border-gray-200 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700/40"*/}
                  {/*              >*/}
                  {/*                <td className="px-3 py-2">*/}
                  {/*                  {item.fuel_type}*/}
                  {/*                </td>*/}
                  {/*                <td className="px-3 py-2">*/}
                  {/*                  {item.standard_kmpl}*/}
                  {/*                </td>*/}
                  {/*                <td className="px-3 py-2">*/}
                  {/*                  {item.is_active ? "Yes" : "No"}*/}
                  {/*                </td>*/}
                  {/*                <td className="px-3 py-2">*/}
                  {/*                  {item.created_at}*/}
                  {/*                </td>*/}
                  {/*              </tr>*/}
                  {/*            ))}*/}
                  {/*          </tbody>*/}
                  {/*        </table>*/}
                  {/*      </div>*/}
                  {/*    </td>*/}
                  {/*  </tr>*/}
                  {/*)}*/}
                </React.Fragment>
              );
            })
          ) : (
            <BTR>
              <TD
                colSpan={headers.length}
                className="text-center text-gray-500"
              >
                {t("kmplPage.noData")}
              </TD>
            </BTR>
          )}
        </TBODY>
      </TABLE>
    </div>
  );
}
