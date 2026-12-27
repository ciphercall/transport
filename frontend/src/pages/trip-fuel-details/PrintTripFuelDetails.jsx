import React, { useState, useEffect } from "react";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
import dayjs from "dayjs";

// Services
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import TripServices from "@/services/TripServices";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

const getColumns = (t) => [
  t("tripFuelDetailsPage.ids"),
  t("tripFuelDetailsPage.entries"),
  t("tripFuelDetailsPage.voucherNo"),
  t("tripFuelDetailsPage.trip"),
  t("tripFuelDetailsPage.fuelHead"),
  t("tripFuelDetailsPage.driver"),
  t("tripFuelDetailsPage.vehicle"),
  t("tripFuelDetailsPage.date"),
  t("tripFuelDetailsPage.fuelQty"),
  t("tripFuelDetailsPage.unitPrice"),
  t("tripFuelDetailsPage.totalAmount"),
  t("tripFuelDetailsPage.odometer"),
  t("tripFuelDetailsPage.sourceType"),
  t("tripFuelDetailsPage.paymentSource"),
  t("tripFuelDetailsPage.note"),
  t("tripFuelDetailsPage.status"),
];

const PrintTripFuelDetails = () => {
  const { t } = useTranslation();
  const columns = getColumns(t);
  const [fuelDetails, setFuelDetails] = useState([]);

  // URL params
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      let filterTrip = "";
      let filterHead = "";
      // let filterDriver = "";
      // let filterVehicle = "";
      let filterDriver = [];
      let filterVehicle = [];
      let filterStatus = "";
      let start = "";
      let end = "";
      let page = 1;
      let limit = 1000;

      const parseIds = (value) => {
        if (!value) return [];
        return value
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      };

      if (sp) {
        filterTrip = sp.get("filterTrip") || "";
        filterHead = sp.get("filterHead") || "";
        // filterDriver = sp.get("filterDriver") || "";
        // filterVehicle = sp.get("filterVehicle") || "";
        filterDriver = parseIds(sp.get("filterDriver"));
        filterVehicle = parseIds(sp.get("filterVehicle"));
        filterStatus = sp.get("filterStatus") || "";
        start = sp.get("start") || "";
        end = sp.get("end") || "";
      }

      const res = await new TripServices().getTripFuelDetailsOnly(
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

      setFuelDetails(res?.data || []);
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

  const data = React.useMemo(
    () =>
      (fuelDetails || []).map((item) => ({
        ...item,
        trip: `(${item?.trip?.trip_code})-${item?.trip?.tripTitle}`,
        account_head_name: item?.account_head?.name || "-",
        vehicle_name:
          item?.vehicle?.tVehicleNo ||
          item?.vehicle?.numberPlate ||
          item?.trip_vehicle?.tVehicleNo ||
          "-",
        driver_name:
          `${item?.driver?.employeeId || ""} ${item?.driver?.employeeName || ""}`.trim() ||
          "-",
      })),
    [fuelDetails],
  );

  //
  const groupedData = React.useMemo(() => {
    const map = new Map();

    const toNum = (value) => Number(value || 0);

    (data || []).forEach((row) => {
      const key = [
        row?.trip_id || row?.trip?.id || "",
        row?.head_id || row?.account_head?.id || "",
        row?.driver_id || row?.driver?.id || "",
        row?.vehicle_id || row?.vehicle?.id || "",
        row?.fuel_date || "",
        row?.unit_price || "",
        row?.status || "",
      ].join("|");

      if (!map.has(key)) {
        map.set(key, {
          ...row,

          ids: [row?.id].filter(Boolean),
          voucherNos: [row?.voucher_no].filter(Boolean),
          odometers: [row?.odometer].filter(Boolean),
          sourceTypes: [row?.source_type].filter(Boolean),
          paymentSources: [row?.payment_source].filter(Boolean),
          notes: [row?.note].filter(Boolean),

          entries: 1,
          fuel_qty: toNum(row?.fuel_qty),
          total_amount: toNum(row?.total_amount),
        });
      } else {
        const existing = map.get(key);

        existing.ids = [...new Set([...existing.ids, row?.id].filter(Boolean))];

        existing.voucherNos = [
          ...new Set([...existing.voucherNos, row?.voucher_no].filter(Boolean)),
        ];

        existing.odometers = [
          ...new Set([...existing.odometers, row?.odometer].filter(Boolean)),
        ];

        existing.sourceTypes = [
          ...new Set(
            [...existing.sourceTypes, row?.source_type].filter(Boolean),
          ),
        ];

        existing.paymentSources = [
          ...new Set(
            [...existing.paymentSources, row?.payment_source].filter(Boolean),
          ),
        ];

        existing.notes = [
          ...new Set([...existing.notes, row?.note].filter(Boolean)),
        ];

        existing.entries += 1;
        existing.fuel_qty += toNum(row?.fuel_qty);
        existing.total_amount += toNum(row?.total_amount);
      }
    });

    return Array.from(map.values()).map((row) => ({
      ...row,
      id_text: row.ids.join(", "),
      voucher_no: row.voucherNos.join(", "),
      odometer: row.odometers.join(", "),
      source_type: row.sourceTypes.join(", "),
      payment_source: row.paymentSources.join(", "),
      note: row.notes.join(", "),
      fuel_qty: Number(row.fuel_qty || 0).toFixed(2),
      total_amount: Number(row.total_amount || 0).toFixed(2),
    }));
  }, [data]);

  // const totalFuelQty = React.useMemo(() => {
  //   return data.reduce((sum, row) => sum + Number(row?.fuel_qty || 0), 0);
  // }, [data]);

  // const totalAmount = React.useMemo(() => {
  //   return data.reduce((sum, row) => sum + Number(row?.total_amount || 0), 0);
  // }, [data]);

  const totalFuelQty = React.useMemo(() => {
    return groupedData.reduce(
      (sum, row) => sum + Number(row?.fuel_qty || 0),
      0,
    );
  }, [groupedData]);

  const totalAmount = React.useMemo(() => {
    return groupedData.reduce(
      (sum, row) => sum + Number(row?.total_amount || 0),
      0,
    );
  }, [groupedData]);

  return (
    <div>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("tripFuelDetailsPage.print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/trip-fuel-details">
          <Button
            text={t("tripFuelDetailsPage.goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <h5 className="print-black text-center">{t("tripFuelDetailsPage.printTitle")}</h5>

      {dateRangeText && (
        <p className="print:text-black mb-4 text-center text-sm font-bold">
          {dateRangeText}
        </p>
      )}

      <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <Th key={i}>{column}</Th>
            ))}
          </tr>
        </thead>

        <tbody className="bg-white">
          {groupedData.length > 0 ? (
            groupedData.map((row, i) => (
              <tr key={i}>
                <Td>{row?.id_text || row?.id}</Td>
                <Td>{row?.entries}</Td>
                <Td>{row?.voucher_no}</Td>
                <Td>{row?.trip || "-"}</Td>
                <Td>{row?.account_head_name}</Td>
                <Td>{row?.driver_name}</Td>
                <Td>{row?.vehicle_name}</Td>
                <Td>
                  {/* {row?.fuel_date
                    ? dayjs(row?.fuel_date).format("YYYY-MM-DD")
                    : ""} */}
                  {formatDate(row.fuel_date) || "-"}
                </Td>
                <Td>{Number(row?.fuel_qty || 0).toFixed(2)}</Td>
                <Td>{Number(row?.unit_price || 0).toFixed(2)}</Td>
                <Td>{Number(row?.total_amount || 0).toFixed(2)}</Td>
                <Td>{row?.odometer}</Td>
                <Td>{row?.source_type}</Td>
                <Td>{row?.payment_source}</Td>
                <Td>{row?.note}</Td>
                <Td>{row?.status}</Td>
              </tr>
            ))
          ) : (
            <tr>
              <Td colSpan={columns.length}>{t("tripFuelDetailsPage.noData")}</Td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-4 flex justify-end">
        <div className="w-full max-w-sm rounded border border-slate-400 p-3 text-sm">
          <div className="mb-2 flex items-center justify-between border-b border-slate-300 pb-2 font-semibold">
            <span>{t("tripFuelDetailsPage.totalFuelQty")}</span>
            <span>{totalFuelQty.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between font-semibold">
            <span>{t("tripFuelDetailsPage.totalAmount")}</span>
            <span>{totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintTripFuelDetails;
