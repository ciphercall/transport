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

export default function IncomeTable({
  data = [],
  handleAction,
  setShow,
  poweredBy,
}) {
  const headers = [
    { label: "Action", width: "w-[60px]" },
    { label: "Status", width: "min-w-[120px]" },
    { label: "Trip", width: "min-w-[100px]" },
    { label: "Customer", width: "min-w-[100px]" },
    { label: "Driver", width: "min-w-[100px]" },
    { label: "Vehicle", width: "min-w-[100px]" },
    { label: "Income Date", width: "min-w-[130px]" },
    { label: "Income Head", width: "min-w-[130px]" },
    { label: "Voucher No", width: "min-w-[100px]" },
    { label: "Payment Details", width: "min-w-[200px]" },
    { label: "Amount", width: "min-w-[100px]" },
    // { label: "Payment Method", width: "min-w-[150px]" },
    { label: "Note", width: "min-w-[180px]" },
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
              const color = statusColors[row?.status] || {
                bg: "bg-gray-500/10 dark:bg-gray-800",
                text: "text-gray-700 dark:text-gray-300",
                ring: "ring-1 ring-gray-500/20",
              };

              return (
                <BTR key={row.id}>
                  {/* Action */}
                  <TD>
                    <SimpleMenu
                      handleAction={handleAction}
                      actions={actions}
                      id={row}
                      DropClassName="left-0"
                    />
                  </TD>
                  {/* Status with dynamic color */}
                  <TD className="text-center">
                    <span
                      className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${color.bg} ${color.text} ${color.ring}`}
                    >
                      {row?.status}
                    </span>
                  </TD>
                  <TD>{row.trip?.tripTitle || "-"}</TD>
                  <TD>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">
                      {row.customer?.tradeName || "-"} ({" "}
                      {row.customer?.dealerCode || "-"})
                    </div>
                  </TD>
                  {/* <TD>{row.customer?.tradeName || "-"}</TD> */}
                  <TD>{row.employee?.employeeName || "-"}</TD>
                  <TD>{row.vehicle?.tVehicleNo || "-"}</TD>
                  <TD>{row?.income_date || "-"}</TD>
                  <TD>{row.incomeHead?.name || "-"}</TD>
                  <TD>{row?.voucher_number || "-"}</TD>
                  {/* <TD>{row?.payment_method?.toUpperCase() || "-"}</TD> */}
                  <TD>
                    <div className="">
                      {row.bank?.bankName || "-"}
                      <br />
                      {row?.payment_method || "-"}
                    </div>
                  </TD>
                  <TD>{row?.income_amount || "-"}</TD>
                  <TD>{row?.note || "-"}</TD>
                </BTR>
              );
            })
          ) : (
            <BTR>
              <TD
                colSpan={headers.length}
                className="text-center text-gray-500"
              >
                No data available
              </TD>
            </BTR>
          )}
        </TBODY>
      </TABLE>
    </div>
  );
}
