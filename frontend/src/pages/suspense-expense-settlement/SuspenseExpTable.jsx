import React, { useState } from "react";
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
import SimpleMenu from "@/pages/Trips/model/Menu.jsx";
import { actions } from "@/pages/suspense-expense-settlement/action.js";
import statusColors from "@/utils/statusColors.js";
import { formatDate, formatDateTime } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function SuspenseExpTable({ data = [], handleAction }) {
  const { t } = useTranslation();
  const [openRow, setOpenRow] = useState(null);

  const headers = [
    { label: t("tripSettlements.id"), width: "w-[10px]" },
    { label: t("tripSettlements.action"), width: "w-[50px]" },
    { label: t("tripSettlements.status"), width: "min-w-[100px]" },
    { label: t("tripSettlements.trip"), width: "min-w-[150px]" },
    { label: t("tripSettlements.vehicle"), width: "min-w-[120px]" },
    { label: t("tripSettlements.driver"), width: "min-w-[150px]" },
    { label: t("tripSettlements.driver_carried"), width: "min-w-[150px]" },
    { label: t("tripSettlements.load_unload"), width: "min-w-[140px]" },
    { label: t("tripSettlements.settlement_date"), width: "min-w-[140px]" },
    { label: t("tripSettlements.advance"), width: "min-w-[100px]" },
    { label: t("tripSettlements.expense"), width: "min-w-[100px]" },
    { label: t("tripSettlements.fuel"), width: "min-w-[100px]" },
    { label: t("tripSettlements.used"), width: "min-w-[100px]" },
    { label: t("tripSettlements.payable"), width: "min-w-[100px]" },
  ];

  const advanceTotal = data.reduce(
    (sum, row) =>
      sum +
      (row.suspense?.reduce((s, i) => s + Number(i.advance_amount || 0), 0) ||
        0),
    0,
  );

  const expenseTotal = data.reduce(
    (sum, row) =>
      sum + (row.expense?.reduce((s, i) => s + Number(i.amount || 0), 0) || 0),
    0,
  );

  const fuelTotal = data.reduce(
    (sum, row) =>
      sum +
      (row.fuel_details?.reduce((s, i) => s + Number(i.total_amount || 0), 0) ||
        0),
    0,
  );

  const usedTotal = expenseTotal + fuelTotal;
  const payableTotal = advanceTotal - usedTotal;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <TABLE>
        <THEAD>
          <HTR>
            {headers.map((h) => (
              <TH key={h.label} className={h.width}>
                {h.label}
              </TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data.length > 0 ? (
            data.map((row, index) => {
              const color = statusColors[row.status] || {
                bg: "bg-gray-500/10 dark:bg-gray-800",
                text: "text-gray-700 dark:text-gray-300",
                ring: "ring-1 ring-gray-500/20",
              };

              const isOpen = openRow === row.id;

              return (
                <React.Fragment key={row.id}>
                  <BTR>
                    {/* Srial No */}
                    <TD>{row.id}</TD>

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
                    <TD className="text-center capitalize">
                      <span
                        className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-semibold ${color.bg} ${color.text} ${color.ring}`}
                      >
                        {t(`tripSettlements.${row.status}`, {
                          defaultValue: row.status,
                        })}
                      </span>
                    </TD>

                    <TD className="text-wrap">
                      [{row.trip?.trip_code}] {row.trip?.tripTitle}
                    </TD>
                    <TD>{row.vehicle?.tVehicleNo}</TD>
                    <TD className="text-wrap">{row.employee?.employeeName}</TD>
                    <TD>
                      <div className="flex flex-col gap-2">
                        <span>
                          {t("tripSettlements.pay")}:{" "}
                          {row?.driver_payable_carried || 0}
                        </span>
                        <span>
                          {t("tripSettlements.due")}:{" "}
                          {row?.driver_due_carried || 0}
                        </span>
                      </div>
                    </TD>

                    <TD>
                      <div className="">
                        <p>
                          {t("tripSettlements.start")}:{" "}
                          {formatDateTime(row.trip?.startDateTime)}
                        </p>
                        <p>
                          {t("tripSettlements.end")}:{" "}
                          {formatDateTime(row.trip?.unloadDateTime)}
                        </p>
                      </div>
                    </TD>

                    <TD>
                      <p>{formatDate(row.settlement_date)}</p>
                    </TD>
                    <TD>{row.advance_amount}</TD>
                    <TD>{row.expense_total}</TD>
                    <TD>{row.fuel_total}</TD>
                    <TD>{row.used_total}</TD>
                    <TD>{row.payable_amount.toLocaleString()}</TD>
                  </BTR>

                  {/* Expanded Row */}
                  {isOpen && (
                    <tr className="bg-gray-50 dark:bg-gray-800/40">
                      <td colSpan={headers.length} className="space-y-6 p-4">
                        {/* ================= Suspense Table ================= */}
                        <div>
                          <h3 className="mb-2 text-sm font-semibold">
                            {t("tripSettlements.suspense_info")}
                          </h3>
                          <table className="w-full border text-sm">
                            <thead>
                              <tr className="bg-gray-100 dark:bg-gray-700">
                                <th className="p-2">
                                  {t("tripSettlements.issue_date")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.voucher")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.purpose")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.amount")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.payment_method")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.status")}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.suspense?.length > 0 ? (
                                row.suspense.map((s) => (
                                  <tr
                                    key={s.id}
                                    className="border-t text-center"
                                  >
                                    <td className="p-2">
                                      {formatDate(s.issue_date)}
                                    </td>
                                    <td className="p-2">{s.voucher_number}</td>
                                    <td className="p-2">{s.purpose}</td>
                                    <td className="p-2">{s.advance_amount}</td>
                                    <td className="p-2">{s.payment_method}</td>
                                    <td className="p-2 capitalize">
                                      {t(`tripSettlements.${s.status}`, {
                                        defaultValue: s.status,
                                      })}
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td
                                    colSpan={4}
                                    className="p-2 text-center text-gray-400"
                                  >
                                    {t("tripSettlements.no_suspense")}
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        {/* ================= Expense Table ================= */}
                        <div>
                          <h3 className="mb-2 text-sm font-semibold">
                            {t("tripSettlements.expense_details")}
                          </h3>
                          <table className="w-full border text-sm">
                            <thead>
                              <tr className="bg-gray-100 dark:bg-gray-700">
                                <th className="p-2">
                                  {t("tripSettlements.date")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.voucher")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.amount")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.payment_method")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.status")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.note")}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.expense?.length > 0 ? (
                                row.expense.map((e) => (
                                  <tr
                                    key={e.id}
                                    className="border-t text-center"
                                  >
                                    <td className="p-2">
                                      {formatDate(e.date)}
                                    </td>
                                    <td className="p-2">{e.voucher_number}</td>
                                    <td className="p-2">{e.amount}</td>
                                    <td className="p-2">{e.payment_method}</td>
                                    <td className="p-2 capitalize">
                                      {t(`tripSettlements.${e.status}`, {
                                        defaultValue: e.status,
                                      })}
                                    </td>
                                    <td className="p-2">{e.note}</td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td
                                    colSpan={4}
                                    className="p-2 text-center text-gray-400"
                                  >
                                    {t("tripSettlements.no_expense")}
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        {/* ================= Fuel Table ================= */}
                        <div>
                          <h3 className="mb-2 text-sm font-semibold">
                            {t("tripSettlements.fuel_details")}
                          </h3>
                          <table className="w-full border text-sm">
                            <thead>
                              <tr className="bg-gray-100 dark:bg-gray-700">
                                <th className="p-2">
                                  {t("tripSettlements.date")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.voucher")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.quantity")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.price")}
                                </th>
                                <th className="p-2">
                                  {t("tripSettlements.total")}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.fuel_details?.length > 0 ? (
                                row.fuel_details.map((f) => (
                                  <tr
                                    key={f.id}
                                    className="border-t text-center"
                                  >
                                    <td className="p-2">{f.fuel_date}</td>
                                    <td className="p-2">{f.voucher_no}</td>
                                    <td className="p-2">{f.fuel_qty}</td>
                                    <td className="p-2">{f.unit_price}</td>
                                    <td className="p-2">{f.total_amount}</td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td
                                    colSpan={5}
                                    className="p-2 text-center text-gray-400"
                                  >
                                    {t("tripSettlements.no_fuel")}
                                  </td>
                                </tr>
                              )}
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
              <TD colSpan={headers.length} className="p-4 text-center">
                {t("tripSettlements.no_data")}
              </TD>
            </BTR>
          )}
        </TBODY>

        {/* ==================== Total ==================== */}
        <tfoot className="border-t-2 bg-gray-100 font-semibold dark:bg-gray-700">
          <tr>
            <td colSpan={8} className="p-2 text-right">
              {t("tripSettlements.total")}:
            </td>
            <td></td>
            <td className="p-2 text-center">{advanceTotal.toLocaleString()}</td>
            <td className="p-2 text-center">{expenseTotal.toLocaleString()}</td>
            <td className="p-2 text-center">{fuelTotal.toLocaleString()}</td>
            <td className="p-2 text-center">{usedTotal.toLocaleString()}</td>
            <td className="p-2 text-center font-bold">
              {payableTotal.toLocaleString()}
            </td>
          </tr>
        </tfoot>
      </TABLE>
    </div>
  );
}
