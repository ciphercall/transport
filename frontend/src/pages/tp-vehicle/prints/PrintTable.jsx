import React from "react";
import { useState, useRef, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import {
  PrinterIcon,
  EllipsisVerticalIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import DetailsPrintTable from "@/pages/maintenance/DetailsPrintTable.jsx";
import TripExpensesPrintTable from "@/pages/suspense-expense-settlement/TripExpensesPrintTable.jsx";
import PrintFooter from "@/components/printing/PrintFooter.jsx";
import IncomeGrossTotal from "@/pages/income/GrandTotal.jsx";
import MaintenanceGrossTotal from "@/pages/maintenance/GrandTotal.jsx";
import KmplGrandTotal from "@/pages/tKMPL/KmplGrandTotal.jsx";
import FuelGrandTotal from "@/pages/tFuel/FuelGrandTotal.jsx";
import RequestDetailsPrintTable from "@/pages/t-products-requests/RequestDetailsPrintTable.jsx";
import SupplierGrandTotal from "@/pages/tp-supplier-bill/SupplierGrandTotal.jsx";
import TripCustomerBillTable from "@/pages/tp-customer-bill/TripCustomerBillTable.jsx";
import CustomerBillPrintTable from "@/pages/tp-customer-bill/CustomerBillPrintTable.jsx";
import { sectorLabel, sectorCodeDisplay } from "@/services/SectorService.js";
import SupplierBillPrintTable from "@/pages/tp-supplier-bill/SupplierBillPrintTable.jsx";
import SuspanseIssuePrintTable from "@/pages/trip-suspanse-issue/SuspanseIssuePrintTable.jsx";
import SettlementGrandTotal from "@/pages/suspense-expense-settlement/SettlementGrandTotal.jsx";
import OwnVehicleDetails from "@/pages/reports/details/OwnVehicleDetails.jsx";
import DriverDetails from "@/pages/reports/details/DriverDetails.jsx";
import FuelDetails from "@/pages/reports/details/FuelDetails.jsx";
import SettlementDetails from "@/pages/suspense-expense-settlement/SettlementDetails.jsx";
import { formatDate, formatDateTime } from "@/utils/date.js";
import MaintenanceParts from "@/pages/maintenanceReports/details/MaintenanceParts.jsx";
import MaintenanceOwnVehicleDetails from "@/pages/maintenanceReports/details/OwnVehicleDetails.jsx";
import FeulDetails from "@/pages/tFuel/validFuel/FeulDetails.jsx";
import ValidFuelGrandTotal from "@/pages/tFuel/validFuel/ValidFuelGrandTotal.jsx";
import { useTranslation } from "react-i18next";

export default function PrintTable({
  data = [],
  poweredBy = "PPHL Transport",
  columns = [],
  customTable,
  documentTitle,
  displayTitle = documentTitle,
  footer,
  total,
  defultTable = true,
  filters = {},
  filtersTitles,
  tableFooter,
  tableClassName = "",
  printSummary,
  renderDetails,
  detailsColumnKey,
  showCompanyLogo = true,
}) {
  const { t, i18n } = useTranslation();
  const [landscape, setLandscape] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [columnDropdown, setColumnDropdown] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState(
    columns.filter((col) => col.default).map((col) => col.key),
  );

  const componentRef = useRef();
  const dropdownRef = useRef();
  const columnDropdownRef = useRef();

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: documentTitle,
  });
  const getPrintedDateTime = () => {
    const now = new Date();

    const date = now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const time = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    return `${date} ${time}`;
  };
  useEffect(() => {
    setLandscape(selectedColumns.length >= 8);
  }, [selectedColumns]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        columnDropdownRef.current &&
        !columnDropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
        setColumnDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleColumn = (key) => {
    setSelectedColumns((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key],
    );
  };

  // ✅ For reportsOwnVehicle the "details" key renders as a sub-row (OwnVehicleDetails),
  // so strip it from thead/tbody — keeps the toggle in the column picker but hides the empty header/cell.
  const getVisibleColumns = () => {
    const detailsAsSubRow = [
      "reportsOwnVehicle",
      "request",
      "maintenance",
      "driverDetails",
      "fuelDetails",
      "settlement",
      "MaintenanceBillPrint",
      "vehicleWiseMaintenanceReport",
      "validFuel",
    ];
    return columns.filter(
      (col) =>
        selectedColumns.includes(col.key) &&
        col.key !== detailsColumnKey &&
        !(detailsAsSubRow.includes(customTable) && col.key === "details"),
    );
  };

  //
  const getValidFuelDynamicLabel = (col) => {
    const translatedLabel = col.labelKey
      ? t(col.labelKey, { defaultValue: col.label })
      : col.label;

    if (customTable !== "validFuel") {
      return translatedLabel;
    }

    if (col.key !== "groupLabel") {
      return translatedLabel;
    }

    const groupBy = data?.[0]?.groupBy?.toLowerCase() || "vehicle";

    if (groupBy === "product") return t("fuelIssuePage.product");
    if (groupBy === "station") return t("fuelIssuePage.station");
    if (groupBy === "trip") return t("fuelIssuePage.trip");
    if (groupBy === "driver") return t("fuelIssuePage.driver");
    if (groupBy === "vehicle") return t("fuelIssuePage.vehicle_no");

    return translatedLabel;
  };
  //

  // ✅ Helper to safely get nested keys like 'trip.tripTitle'
  const getNestedValue = (obj, key) => {
    const value = key.split(".").reduce((acc, k) => acc?.[k], obj);

    if (customTable === "request" && key === "company.nameEn") {
      return (i18n.resolvedLanguage === "bn" ? obj.company?.nameBn : obj.company?.nameEn) || obj.company?.nameEn || "";
    }
    if (customTable === "request" && key === "status") {
      return t(`productStoreRequestPage.statuses.${value}`, { defaultValue: value || "" });
    }
    const column = columns.find((col) => col.key === key);

    if (
      key === "status" &&
      column?.labelKey?.startsWith("fuelIssuePage.")
    ) {
      return t("fuelIssuePage." + value, { defaultValue: value || "" });
    }

    // ✅ Handle array of dates
    if (Array.isArray(value)) {
      return value.map((v) => formatDate(v)).join(" | ");
    }

    // ✅ Handle datetime (has time)
    if (typeof value === "string" && value.includes(":")) {
      return formatDateTime(value);
    }

    // ✅ Handle only explicit date-shaped strings.
    // Numeric strings such as fuel prices ("101") must remain numeric.
    const isDateString =
      typeof value === "string" &&
      (/^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/.test(value) ||
        /^\d{2}[/-]\d{2}[/-]\d{4}$/.test(value));

    if (isDateString && !isNaN(Date.parse(value))) {
      return formatDate(value);
    }

    if (key === "details" && Array.isArray(obj.details)) {
      return (
        <div className="text-left">
          {obj.details.map((d, i) => (
            <div key={i}>
              {d?.fuel_type} - {d?.standard_kmpl}
            </div>
          ))}
        </div>
      );
    }

    // ✅ FIX 1: BLOCK details cell content for reportsOwnVehicle
    // details is an object (not array), rendered separately via OwnVehicleDetails row
    if (customTable === "reportsOwnVehicle" && key === "details") {
      return "";
    }

    // ✅ Trip Display (code + title)
    if (key === "tripDisplay" && obj.trip) {
      return `[${obj.trip?.trip_code || ""}] ${obj.trip?.tripTitle || ""}`;
    }

    // console.log("totals.kmpl", key);

    // ✅ KMPL (code + title)
    if (key === "totals.kmpl" && obj) {
      const kmpl = obj.totals?.totalOdometer / obj.totals?.totalFuelQty;

      return <div>{Number(kmpl).toFixed(2)}</div>;
    }

    // ✅ Trip Display (code + title) just report t-exp
    if (key === "tripDisplay" && obj) {
      return `[${obj.tripCode || ""}] ${obj.tripTitle || ""}`;
    }

    if (key === "carried") {
      return (
        <div className="flex flex-col leading-tight">
          <span>Pay: {obj?.driver_payable_carried || 0}</span>
          <span>Due: {obj?.driver_due_carried || 0}</span>
        </div>
      );
    }

    if (key === "skmpl") {
      const fuels = obj?.kmplInfo?.flatMap((k) => k.fuelInfo || []) || [];
      if (!fuels.length) return "0";

      return (
        <div className="flex flex-col text-xs leading-tight">
          {fuels.map((f, i) => (
            <div key={i} className="flex justify-between gap-2 capitalize">
              <span className="font-medium">{f.fuel_type}</span>
              <span>{f.standard_kmpl}</span>
            </div>
          ))}
        </div>
      );
    }

    if (key === "loadUnload") {
      return (
        <div className="flex flex-col leading-tight">
          <span>start: {formatDateTime(obj?.trip?.startDateTime) || "-"}</span>
          <span>end: {formatDateTime(obj?.trip?.unloadDateTime) || "-"}</span>
        </div>
      );
    }

    if (key === "cStatus") {
      const delivered = obj?.details?.trips?.length;

      const tripCount = obj?.tripCount;

      return (
        <div className="flex flex-col leading-tight">
          {obj?.draft ? <span>Draft: {obj.draft}</span> : null}

          {obj?.inTransit ? <span>InTra: {obj.inTransit}</span> : null}

          <span>Dle: {delivered ?? tripCount ?? 0}</span>
        </div>
      );
    }

    if (key === "trip_expenses" && Array.isArray(obj.trip_expenses)) {
      return obj.trip_expenses
        .map((d) => `${d.voucher_number} - ${d.date}`)
        .join(",");
    }

    if (key === "record_date" && obj.record_date) {
      return formatDate(obj.record_date);
    }

    // ✅ FIXED PART
    // const value = key.split(".").reduce((acc, k) => acc?.[k], obj);

    // ✅ Sector cells render `Name (code)` — the code is read-only (HRM sync).
    // Configs keep using `sector.name` / `sector_name`; the sibling code is
    // resolved here so no print column has to be changed to a custom renderer.
    if (/(^|\.)sector\.name$/.test(key)) {
      const parentPath = key.replace(/\.?sector\.name$/, "");
      const parent = parentPath
        ? parentPath.split(".").reduce((acc, k) => acc?.[k], obj)
        : obj;

      if (parent?.sector) {
        return sectorLabel(parent.sector, "-");
      }
    }

    if (/(^|\.)sector_name$/.test(key)) {
      const parentPath = key.replace(/\.?sector_name$/, "");
      const parent = parentPath
        ? parentPath.split(".").reduce((acc, k) => acc?.[k], obj)
        : obj;

      return sectorLabel(
        {
          name: value,
          sectorCode:
            parent?.sector_code ??
            parent?.sectorCode ??
            parent?.sector?.sectorCode,
        },
        "-",
      );
    }

    // ✅ Explicit sector code column: `sector.sectorCode` / `sector_code`.
    if (/(^|\.)sector\.sectorCode$/.test(key)) {
      return sectorCodeDisplay(
        key.replace(/\.?sector\.sectorCode$/, "")
          ? key
              .replace(/\.?sector\.sectorCode$/, "")
              .split(".")
              .reduce((acc, k) => acc?.[k], obj)
          : obj,
      );
    }

    // Default behavior for nested keys
    // return key.split(".").reduce((acc, k) => (acc ? acc[k] : ""), obj) || "";
    return value ?? "";
  };

  // Total show
  const renderTotal = () => {
    switch (total) {
      case "income":
        return <IncomeGrossTotal data={data} />;

      case "maintenance":
        return <MaintenanceGrossTotal data={data} />;

      case "kmpl":
        return <KmplGrandTotal data={data} />;

      case "fuel":
        return <FuelGrandTotal data={data} />;
      case "validFuel":
        return <ValidFuelGrandTotal data={data} />;

      case "settlement":
        return <SettlementGrandTotal data={data} />;

      case "supplier":
      case "customer":
      case "suspense":
        return <SupplierGrandTotal type={total} data={data} />;

      default:
        return null;
    }
  };

  // Filter View
  const FilterInlineView = ({ filters, titles }) => {
    const items = titles
      ?.map((item) => {
        const value = filters[item.key];
        if (!value) return null;

        const displayValue = item.render
          ? item.render(value, filters)
          : formatDate(value);

        return `${item.label}: ${displayValue}`;
      })
      .filter(Boolean);

    return (
      <p className="text-sm" style={{ color: "#000" }}>
        {items?.join(" | ")}
      </p>
    );
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-700">
          {t("tripInformationPage.preview")}
        </h2>
        <div className="relative flex items-center gap-4">
          <PrinterIcon
            onClick={printFn}
            className="h-6 w-6 cursor-pointer text-blue-600 hover:text-green-600"
          />
          <div ref={dropdownRef} className="relative">
            <EllipsisVerticalIcon
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="h-6 w-6 cursor-pointer text-gray-400 hover:text-green-600"
            />
            {dropdownOpen && (
              <div className="absolute right-0 top-8 z-50 w-44 rounded-md bg-white shadow-md">
                <ul className="py-1 text-sm text-gray-900">
                  <li
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setLandscape(false);
                      setDropdownOpen(false);
                    }}
                  >
                    {t("tripInformationPage.portrait")}{" "}
                    {!landscape && (
                      <CheckIcon className="h-4 w-4 text-green-500" />
                    )}
                  </li>
                  <li
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setLandscape(true);
                      setDropdownOpen(false);
                    }}
                  >
                    {t("tripInformationPage.landscape")}{" "}
                    {landscape && (
                      <CheckIcon className="h-4 w-4 text-green-500" />
                    )}
                  </li>
                  {columns.length > 0 && (
                    <li
                      className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                      onClick={() => {
                        setColumnDropdown((prev) => !prev);
                        setDropdownOpen(false);
                      }}
                    >
                      {t("tripInformationPage.columns")}
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
          {columnDropdown && (
            <div
              ref={columnDropdownRef}
              className="absolute right-0 top-20 z-50 w-48 rounded-md bg-white shadow-md"
            >
              <ul className="py-1 text-xs text-gray-950">
                {columns.map((col) => (
                  <li
                    key={col.key}
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => toggleColumn(col.key)}
                  >
                    {getValidFuelDynamicLabel(col)}
                    {selectedColumns.includes(col.key) && (
                      <CheckIcon className="h-4 w-4 text-green-500" />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ===================== PREVIEW SECTION ===================== */}
      <div className="overflow-x-auto rounded-md border border-gray-300 bg-white p-6 px-4 py-2 shadow-sm print:hidden">
        <HeaderCom showLogo={showCompanyLogo} />
        <p className="mb-2 text-center text-lg font-bold text-gray-950">
          {displayTitle}
        </p>
        <FilterInlineView filters={filters} titles={filtersTitles} />
        {defultTable && (
          <table className={`min-w-full border-collapse border border-gray-400 text-sm text-gray-950 ${tableClassName}`}>
            <thead className="bg-gray-100 text-left text-sm uppercase">
              <tr>
                {getVisibleColumns().map((col) => (
                  <th key={col.key} className="px-1 py-0.5">
                    {/* {col.label} */}
                    {getValidFuelDynamicLabel(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {data.length > 0 ? (
                data.map((item, index) => (
                  <React.Fragment key={index}>
                    <tr className="border-t hover:bg-gray-50">
                      {getVisibleColumns().map((col) => (
                        <td
                          key={col.key}
                          className="!text-black border-r border-gray-500 px-1 py-0.5 font-normal last:border-r-0"
                          style={{ color: "#000" }}
                        >
                          {/*{getNestedValue(item, col.key)}*/}
                          {col.render
                            ? col.render(item)
                            : getNestedValue(item, col.key)}
                        </td>
                      ))}
                    </tr>

                    {renderDetails && (!detailsColumnKey || selectedColumns.includes(detailsColumnKey)) && (
                      <tr>
                        <td colSpan={getVisibleColumns().length} className="p-1">
                          {renderDetails(item)}
                        </td>
                      </tr>
                    )}

                    {/* DETAILS SECTION FOR MAINTENANCE */}
                    {customTable === "maintenance" &&
                      selectedColumns.includes("details") &&
                      item.details?.length > 0 && (
                        <DetailsPrintTable
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* Trip Exp show */}
                    {selectedColumns.includes("trip_expenses") &&
                      item.trip_expenses?.length > 0 && (
                        <TripExpensesPrintTable
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR REQUEST */}
                    {customTable === "request" &&
                      selectedColumns.includes("details") &&
                      item.details?.length > 0 && (
                        <RequestDetailsPrintTable
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR settlement */}
                    {customTable === "settlement" &&
                      selectedColumns.includes("details") &&
                      item.details?.length > 0 && (
                        <SettlementDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR driverDetails */}
                    {customTable === "driverDetails" &&
                      selectedColumns.includes("details") &&
                      item.details && (
                        <DriverDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {customTable === "fuelDetails" &&
                      selectedColumns.includes("details") &&
                      (item?.details?.insideFuel ||
                        item?.details?.outsideFuel) && (
                        <FuelDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {customTable === "validFuel" &&
                      selectedColumns.includes("details") &&
                      (item?.details || item?.details) && (
                        <FeulDetails
                          row={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* ✅ FIX 2: DETAILS SECTION FOR reportsOwnVehicle (preview)
                        item.details is an OBJECT not array — use truthiness check only */}
                    {customTable === "reportsOwnVehicle" &&
                      selectedColumns.includes("details") &&
                      item.details && (
                        <OwnVehicleDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* MaintenanceBillPrint */}
                    {customTable === "MaintenanceBillPrint" &&
                      selectedColumns.includes("details") &&
                      item.parts && (
                        <MaintenanceParts
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* vehicleWiseMaintenanceReport */}
                    {customTable === "vehicleWiseMaintenanceReport" &&
                      selectedColumns.includes("details") &&
                      item.jobs && (
                        <MaintenanceOwnVehicleDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}
                  </React.Fragment>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={selectedColumns.length}
                    className="px-4 py-4 text-center text-gray-500"
                  >
                    {t("tripInformationPage.no_records")}
                  </td>
                </tr>
              )}
            </tbody>

            {tableFooter && (
              <tfoot>
                {React.cloneElement(tableFooter, {
                  selectedColumns,
                  data,
                })}
              </tfoot>
            )}
          </table>
        )}

        {documentTitle === "Trip Customer Bill" && (
          <CustomerBillPrintTable data={data} />
        )}

        {documentTitle === "Trip Supplier Bill" && (
          <SupplierBillPrintTable data={data} />
        )}

        {documentTitle === "Trip Suspense Issues" && (
          <SuspanseIssuePrintTable data={data} />
        )}
      </div>

      {/* ===================== PRINT SECTION ===================== */}
      <div className="print-section" ref={componentRef}>
        <style>
          {`
            @page {
              size: A4 ${landscape ? "landscape" : "portrait"};
              margin: 6mm 6mm;
            }
            @media print {
              .print-section { display: block; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ccc; padding: 2px; font-size: 12px; }
              th { background: #f2f2f2; }
              .print-section .report-print-table {
                border: 1px solid #64748b !important;
              }
              .print-section .report-print-table > thead > tr > th,
              .print-section .report-print-table > tbody > tr > td,
              .print-section .report-print-table > tfoot > tr > td {
                border: 1px solid #64748b !important;
              }
              .print-section .report-print-table > tbody > tr {
                break-inside: avoid;
                page-break-inside: avoid;
              }
              .print-section .vehicle-ledger-print > tbody > .vehicle-ledger-trip-details,
              .print-section .vehicle-ledger-print > tbody > .vehicle-ledger-trip-details > td {
                break-inside: auto;
                page-break-inside: auto;
              }
              .print-section .vehicle-ledger-print .vehicle-ledger-trip-details table {
                break-inside: auto;
                page-break-inside: auto;
              }
              .print-section .vehicle-ledger-print .vehicle-ledger-trip-details tbody > tr {
                break-inside: avoid;
                page-break-inside: avoid;
              }
              .print-section .vehicle-ledger-print > tfoot {
                display: table-row-group;
              }
            }
            @media screen {
              .print-section { display: none; }
            }
          `}
        </style>
        <div className="receipt-container">
          <HeaderCom showLogo={showCompanyLogo} />
          <h2 className="mb-2 text-center text-lg font-bold">{displayTitle}</h2>
          <div className="flex items-end justify-between gap-3">
            <FilterInlineView filters={filters} titles={filtersTitles} />
            {printSummary && (
              <div className="shrink-0 text-right text-[11px] font-bold text-black">
                {printSummary}
              </div>
            )}
          </div>
          {defultTable && documentTitle !== "Trip Supplier Bill" && (
            <table className={`report-print-table ${customTable === "reportsOwnVehicle" ? "vehicle-ledger-print" : ""} !text-black min-w-full border-collapse border border-gray-800 text-sm ${tableClassName}`}>
              <thead>
                <tr>
                  {getVisibleColumns().map((col) => (
                    <th
                      key={col.key}
                      className="border px-1 py-0.5 text-left text-sm text-gray-950"
                    >
                      {/* {col.label} */}
                      {getValidFuelDynamicLabel(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {data.map((item, index) => (
                  <React.Fragment key={index}>
                    <tr>
                      {getVisibleColumns().map((col) => (
                        <td
                          key={col.key}
                          className="!text-black border-r border-gray-300 px-1 py-0.5 font-normal last:border-r-0"
                          style={{ color: "#000" }}
                        >
                          {col.render
                            ? col.render(item)
                            : getNestedValue(item, col.key)}
                        </td>
                      ))}
                    </tr>

                    {renderDetails && (!detailsColumnKey || selectedColumns.includes(detailsColumnKey)) && (
                      <tr>
                        <td colSpan={getVisibleColumns().length} className="p-1">
                          {renderDetails(item)}
                        </td>
                      </tr>
                    )}

                    {/* DETAILS SECTION FOR MAINTENANCE */}
                    {customTable === "maintenance" &&
                      selectedColumns.includes("details") &&
                      item.details?.length > 0 && (
                        <DetailsPrintTable
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* Trip Exp show */}
                    {selectedColumns.includes("trip_expenses") &&
                      item.trip_expenses?.length > 0 && (
                        <TripExpensesPrintTable
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR REQUEST */}
                    {customTable === "request" &&
                      selectedColumns.includes("details") &&
                      item.details?.length > 0 && (
                        <RequestDetailsPrintTable
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR REQUEST */}
                    {customTable === "driverDetails" &&
                      selectedColumns.includes("details") &&
                      item.details && (
                        <DriverDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR FUEL */}
                    {customTable === "fuelDetails" &&
                      selectedColumns.includes("details") &&
                      (item?.details?.insideFuel ||
                        item?.details?.outsideFuel) && (
                        <FuelDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {customTable === "validFuel" &&
                      selectedColumns.includes("details") &&
                      (item?.details || item?.details) && (
                        <FeulDetails
                          row={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* DETAILS SECTION FOR settlement */}
                    {customTable === "settlement" &&
                      selectedColumns.includes("details") &&
                      item.details?.length > 0 && (
                        <SettlementDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* ✅ FIX 3: DETAILS SECTION FOR reportsOwnVehicle (print)
                        Was ENTIRELY MISSING from the print section.
                        item.details is an OBJECT not array — use truthiness check only */}
                    {customTable === "reportsOwnVehicle" &&
                      selectedColumns.includes("details") &&
                      item.details && (
                        <OwnVehicleDetails
                          item={item}
                          selectedColumns={selectedColumns}
                          columnCount={getVisibleColumns().length}
                        />
                      )}

                    {/* MaintenanceBillPrint */}
                    {customTable === "MaintenanceBillPrint" &&
                      selectedColumns.includes("details") &&
                      item.parts && (
                        <MaintenanceParts
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}

                    {/* vehicleWiseMaintenanceReport */}
                    {customTable === "vehicleWiseMaintenanceReport" &&
                      selectedColumns.includes("details") &&
                      item.jobs && (
                        <MaintenanceOwnVehicleDetails
                          item={item}
                          selectedColumns={selectedColumns}
                        />
                      )}
                  </React.Fragment>
                ))}
              </tbody>

              {/* Table Footer */}
              {tableFooter && (
                <tfoot>
                  {React.cloneElement(tableFooter, {
                    selectedColumns,
                    data,
                  })}
                </tfoot>
              )}
            </table>
          )}

          {documentTitle === "Trip Customer Bill" && (
            <CustomerBillPrintTable data={data} />
          )}

          {documentTitle === "Trip Supplier Bill" && (
            <SupplierBillPrintTable data={data} />
          )}

          {documentTitle === "Trip Suspense Issues" && (
            <SuspanseIssuePrintTable data={data} />
          )}

          {/* Total */}
          {renderTotal()}

          {/* Footer */}
          {footer && (
            <PrintFooter className={footer.className} title={footer.title} />
          )}

          <div className="mt-4 flex justify-between">
            {/* Today date */}
            <p className="!text-black text-xs">
              Printed on: {getPrintedDateTime()}
            </p>

            <p className="text-right text-xs text-gray-500">
              Powered by {poweredBy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
