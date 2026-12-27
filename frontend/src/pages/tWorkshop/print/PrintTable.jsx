import { useState, useRef, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import {
  PrinterIcon,
  EllipsisVerticalIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import { useTranslation } from "react-i18next";

export default function PrintTable({
  data = [],
  poweredBy = "PPHL Transport",
  columns = [],
}) {
  const { t } = useTranslation();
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
    documentTitle: "Workshop-List",
  });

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

  const getNestedValue = (obj, key) => {
    const raw =
      key.split(".").reduce((acc, k) => (acc ? acc[k] : ""), obj) || "";
    if (key === "status") {
      return t(
        raw.toLowerCase() === "active"
          ? "workshopPage.active"
          : "workshopPage.inactive",
      );
    }
    // Check if column has a format function
    const col = columns.find((c) => c.key === key);
    return col?.format ? col.format(raw) : raw;
  };

  const displayedColumns = columns.filter((col) =>
    selectedColumns.includes(col.key),
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-700">
          {t("workshopPage.preview")}
        </h2>
        <div className="relative flex items-center gap-4">
          <button
            type="button"
            onClick={printFn}
            className="rounded-md p-2 text-blue-600 transition hover:bg-blue-50 hover:text-green-600"
            aria-label={t("tripInformationPage.print")}
          >
            <PrinterIcon className="h-6 w-6" />
          </button>
          <div ref={dropdownRef} className="relative">
            <EllipsisVerticalIcon
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="h-6 w-6 cursor-pointer text-gray-400 hover:text-green-600"
            />
            {dropdownOpen && (
              <div className="absolute right-0 top-8 z-50 w-44 rounded-md bg-white shadow-md">
                <ul className="py-1 text-sm text-gray-700">
                  <li
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setLandscape(false);
                      setDropdownOpen(false);
                    }}
                  >
                    {t("workshopPage.portrait")} {" "}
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
                    {t("workshopPage.landscape")} {" "}
                    {landscape && (
                      <CheckIcon className="h-4 w-4 text-green-500" />
                    )}
                  </li>
                  <li
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setColumnDropdown((prev) => !prev);
                      setDropdownOpen(false);
                    }}
                  >
                    {t("workshopPage.columns")}
                  </li>
                </ul>
              </div>
            )}
          </div>
          {columnDropdown && (
            <div
              ref={columnDropdownRef}
              className="absolute right-0 top-20 z-50 w-48 rounded-md bg-white shadow-md"
            >
              <ul className="py-1 text-sm text-gray-700">
                {columns.map((col) => (
                  <li
                    key={col.key}
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => toggleColumn(col.key)}
                  >
                    {t(col.labelKey, { defaultValue: col.label })}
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

      {/* Table Preview */}
      <div className="overflow-x-auto rounded-md border border-gray-300 bg-white shadow-sm">
        <HeaderCom />

        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-100 text-left text-xs uppercase">
            <tr>
              {displayedColumns.map((col) => (
                <th key={col.key} className="px-4 py-2">
                  {t(col.labelKey, { defaultValue: col.label })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  {displayedColumns.map((col) => (
                    <td key={col.key} className="px-4 py-2">
                      {getNestedValue(item, col.key)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={displayedColumns.length}
                  className="px-4 py-4 text-center text-gray-500"
                >
                  {t("workshopPage.no_data")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Print Section */}
      <div className="print-section" ref={componentRef}>
        <style>{`
          @page {
            size: A4 ${landscape ? "landscape" : "portrait"};
            margin: 10mm 4mm;
          }
          @media print {
            .print-section {
              display: block !important;
              position: static !important;
              width: auto !important;
            }
            .workshop-print-table { width: 100%; border-collapse: collapse; }
            .workshop-print-table thead { display: table-header-group !important; }
            .workshop-print-table tbody { display: table-row-group; }
            .workshop-print-table tr { break-inside: avoid; page-break-inside: avoid; }
            .workshop-print-table th,
            .workshop-print-table td {
              border: 1px solid #94a3b8;
              padding: 6px;
              font-size: 11px;
              color: #0f172a !important;
            }
            .workshop-print-table .column-heading {
              background: #e2e8f0 !important;
              font-weight: 700;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .workshop-print-header-cell {
              border: 0 !important;
              padding: 0 0 8px !important;
            }
          }
          @media screen {
            .print-section {
              position: fixed;
              left: -10000px;
              top: 0;
              width: 1120px;
              pointer-events: none;
            }
          }
        `}</style>
        <div className="receipt-container">
          <HeaderCom />
          <h2 className="mb-3 text-center text-lg font-bold text-slate-900">
            {t("workshopPage.list")}
          </h2>
          <table className="workshop-print-table min-w-full border-collapse border text-sm text-gray-800">
            <thead style={{ display: "table-header-group" }}>
              <tr>
                {displayedColumns.map((col) => (
                  <th
                    key={col.key}
                    className="column-heading border px-4 py-2 text-left font-semibold"
                    scope="col"
                    style={{
                      border: "1px solid #94a3b8",
                      backgroundColor: "#e2e8f0",
                      color: "#0f172a",
                      fontWeight: 700,
                    }}
                  >
                    {t(col.labelKey, { defaultValue: col.label })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <tr key={index}>
                    {displayedColumns.map((col) => (
                      <td key={col.key} className="border px-4 py-2">
                        {getNestedValue(item, col.key)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={displayedColumns.length}
                    className="border px-4 py-2 text-center text-gray-500"
                  >
                    {t("workshopPage.no_data")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mt-4 text-right text-xs text-gray-500">
            {t("workshopPage.powered_by", { name: poweredBy })}
          </p>
        </div>
      </div>
    </div>
  );
}
