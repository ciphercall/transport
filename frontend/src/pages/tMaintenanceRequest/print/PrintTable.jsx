import { useState, useRef, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import {
  PrinterIcon,
  EllipsisVerticalIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import RequestGrossTotal from "@/pages/tMaintenanceRequest/GrandTotal.jsx";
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
    documentTitle: "Vehicle-List",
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
          {t("maintenanceRequest.request_list_preview")}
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
                <ul className="py-1 text-sm text-gray-700">
                  <li
                    className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setLandscape(false);
                      setDropdownOpen(false);
                    }}
                  >
                    {t("maintenanceRequest.portrait")} {" "}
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
                    {t("maintenanceRequest.landscape")} {" "}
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
                    {t("maintenanceRequest.columns")}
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
                  {t("maintenanceRequest.no_data")}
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
            .print-section { display: block; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ccc; padding: 6px; font-size: 12px; }
            th { background: #f2f2f2; }
          }
          @media screen {
            .print-section { display: none; }
          }
        `}</style>
        <div className="receipt-container">
          <HeaderCom />
          <h2 className="mb-2 text-center text-lg font-bold">
            {t("maintenanceRequest.request_list")}
          </h2>
          <table className="min-w-full border-collapse border text-sm text-gray-800">
            <thead>
              <tr>
                {displayedColumns.map((col) => (
                  <th
                    key={col.key}
                    className="border px-4 py-2 text-left font-semibold"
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
                    {t("maintenanceRequest.no_data")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {/* Total */}
          <RequestGrossTotal data={data} />

          <p className="mt-4 text-right text-xs text-gray-500">
            {t("maintenanceRequest.powered_by", { name: poweredBy })}
          </p>
        </div>
      </div>
    </div>
  );
}
