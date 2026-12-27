import React, { useState, useEffect, useMemo } from "react";
import Card from "@/components/ui/Card";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
import dayjs from "dayjs";

// Services
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import TripExpenseService from "@/services/TripExpenseService";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

const PrintTripExpense = () => {
  const { t } = useTranslation();
  const columns = [
    t("tripExpenses.id"),
    t("tripExpenses.voucher_no"),
    t("tripExpenses.expense_head"),
    t("tripExpenses.driver"),
    t("tripExpenses.vehicle"),
    t("tripExpenses.date"),
    t("tripExpenses.amount"),
    t("tripExpenses.payment_method"),
    t("tripExpenses.payment_head"),
    t("tripExpenses.note"),
    t("tripExpenses.status"),
  ];
  const [fpledgers, setFpLedgers] = useState([]);

  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      let filterTrip = "";
      let filterHead = "";
      let filterDriver = "";
      let filterVehicle = "";
      let filterStatus = "";
      let start = "";
      let end = "";
      let page = 1;
      let limit = 3000;

      if (sp) {
        filterTrip = sp.get("filterTrip") || "";
        filterHead = sp.get("filterHead") || "";
        filterDriver = sp.get("filterDriver") || "";
        filterVehicle = sp.get("filterVehicle") || "";
        filterStatus = sp.get("filterStatus") || "";
        start = sp.get("start") || "";
        end = sp.get("end") || "";
      }

      const data = await new TripExpenseService().getAll(
        filterTrip,
        filterHead,
        filterDriver,
        filterVehicle,
        filterStatus,
        start,
        end,
        page,
        limit,
      );

      setFpLedgers(data.data || []);
    } catch (err) {
      console.log(err);
    }
  }

  function print() {
    window.print();
  }

  useEffect(() => {
    getAll(searchParams);
  }, []);

  const dateRangeText = React.useMemo(() => {
    const s = searchParams.get("start");
    const e = searchParams.get("end");

    const fmt = (d) => dayjs(d).format("MMMM D, YYYY");
    const hasValid = (d) => !!d && dayjs(d).isValid();

    if (hasValid(s) && hasValid(e)) return `${fmt(s)} - ${fmt(e)}`;
    if (hasValid(s)) return fmt(s);
    if (hasValid(e)) return fmt(e);
    return "";
  }, [searchParams]);

  const data = useMemo(
    () =>
      (fpledgers || []).map((fpl) => ({
        ...fpl,
        tripLabel: `(${fpl?.trip?.trip_code || "-"}) ${
          fpl?.trip?.tripTitle || "-"
        }`,
        expenseHeadName: fpl?.accountLedgerName?.name || "-",
        paymentHeadName:
          fpl?.bank?.shortName || fpl?.payableAccountLedgerName?.name || "-",
        driverName:
          `${fpl?.employee?.employeeId || ""} ${
            fpl?.employee?.employeeName || ""
          }`.trim() || "-",
        vehicleName: fpl?.vehicle?.tVehicleNo || "-",
      })),
    [fpledgers],
  );

  const groupedData = useMemo(() => {
    const map = new Map();

    const toNum = (value) => Number(value || 0);

    (data || []).forEach((row) => {
      const tripKey = row?.trip_id || row?.tripLabel || `no-trip-${row?.id}`;

      if (!map.has(tripKey)) {
        map.set(tripKey, {
          trip_id: row?.trip_id,
          tripLabel: row?.tripLabel || "-",
          driverName: row?.driverName || "-",
          vehicleName: row?.vehicleName || "-",

          entries: 0,
          totalAmount: 0,

          statuses: [],
          dates: [],
          expenses: [],
        });
      }

      const group = map.get(tripKey);

      group.entries += 1;
      group.totalAmount += toNum(row?.amount);

      if (row?.status) group.statuses.push(row.status);
      if (row?.date) group.dates.push(row.date);

      group.expenses.push(row);
    });

    return Array.from(map.values()).map((group) => {
      const statusCount = group.statuses.reduce((acc, status) => {
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      const statusText = Object.entries(statusCount)
        .map(
          ([status, count]) =>
            `${t(`tripExpenses.${status.toLowerCase()}`, {
              defaultValue: status,
            })}: ${count}`,
        )
        .join(", ");

      const sortedDates = [...group.dates].sort();

      return {
        ...group,
        statusText: statusText || "-",
        dateRange:
          sortedDates.length > 1
            ? `${dayjs(sortedDates[0]).format("MMM D, YYYY")} - ${dayjs(
                sortedDates[sortedDates.length - 1],
              ).format("MMM D, YYYY")}`
            : sortedDates[0]
              ? dayjs(sortedDates[0]).format("MMM D, YYYY")
              : "-",
      };
    });
  }, [data, t]);

  const grandTotalAmount = useMemo(() => {
    return groupedData.reduce(
      (sum, group) => sum + Number(group?.totalAmount || 0),
      0,
    );
  }, [groupedData]);

  return (
    <div>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("tripExpenses.print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />

        <Link to="/trip-expense">
          <Button
            text={t("tripExpenses.go_back")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <h5 className="print-black text-center">{t("tripExpenses.print_title")}</h5>

      {dateRangeText && (
        <p className="print:text-black mb-2 text-center text-sm font-bold">
          {dateRangeText}
        </p>
      )}

      <p className="print:text-black mb-4 text-center text-xs font-semibold">
        {t("tripExpenses.print_date")}: {dayjs().format("MMMM D, YYYY hh:mm A")}
      </p>

      {groupedData.map((group, groupIndex) => (
        <div key={groupIndex} className="mb-6">
          <div className="text-black mb-2 rounded border border-slate-500 p-2 text-sm font-semibold">
            <div>
              {t("tripExpenses.trip")}: <span>{group.tripLabel}</span>
            </div>
            <div className="mt-1 grid grid-cols-4 gap-2 text-xs">
              <span>{t("tripExpenses.rows")}: {group.entries}</span>
              <span>{t("tripExpenses.date")}: {group.dateRange}</span>
              <span>
                {t("tripExpenses.total_amount")}: {Number(group.totalAmount || 0).toFixed(2)}
              </span>
              <span>{t("tripExpenses.status")}: {group.statusText}</span>
            </div>
          </div>

          <table className="min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
            <thead>
              <tr>
                {columns.map((column, i) => (
                  <Th key={i}>{column}</Th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {(group.expenses || []).map((fpl, i) => (
                <tr key={i}>
                  <Td>{fpl.id}</Td>
                  <Td>{fpl.voucher_number}</Td>
                  <Td>{fpl.expenseHeadName}</Td>
                  <Td>{fpl.driverName}</Td>
                  <Td>{fpl.vehicleName}</Td>
                  <Td>
                    {/* {fpl.date ? dayjs(fpl.date).format("YYYY-MM-DD") : "-"} */}
                    {formatDate(fpl.date) || "-"}
                  </Td>

                  <Td>{Number(fpl.amount || 0).toFixed(2)}</Td>
                  <Td>
                    {t(`tripExpenses.${fpl.payment_method?.toLowerCase().replaceAll(" ", "_")}`, {
                      defaultValue: fpl.payment_method,
                    })}
                  </Td>
                  <Td>{fpl.paymentHeadName}</Td>
                  <Td>{fpl.note}</Td>
                  <Td>
                    {t(`tripExpenses.${fpl.status?.toLowerCase()}`, {
                      defaultValue: fpl.status,
                    })}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <div className="mt-4 flex justify-end">
        <div className="w-full max-w-sm rounded border border-slate-400 p-3 text-sm">
          <div className="mb-2 flex items-center justify-between border-b border-slate-300 pb-2 font-semibold">
            <span>{t("tripExpenses.total_trips")}</span>
            <span>{groupedData.length}</span>
          </div>

          <div className="mb-2 flex items-center justify-between border-b border-slate-300 pb-2 font-semibold">
            <span>{t("tripExpenses.total_expense_rows")}</span>
            <span>{data.length}</span>
          </div>

          <div className="flex items-center justify-between font-semibold">
            <span>{t("tripExpenses.grand_total_amount")}</span>
            <span>{grandTotalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintTripExpense;
