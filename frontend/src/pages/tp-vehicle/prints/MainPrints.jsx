import { useState, useRef, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import {
  PrinterIcon,
  EllipsisVerticalIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

export default function MainPrint({ data = [], poweredBy = "Your Company" }) {
  const [landscape, setLandscape] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [columnDropdown, setColumnDropdown] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([
    "tVehicleNo",
    "color",
    "ownership",
    "status",
  ]);

  const componentRef = useRef();
  const dropdownRef = useRef();
  const columnDropdownRef = useRef();

  const columns = [
    { key: "tVehicleNo", label: "Vehicle No" },
    { key: "color", label: "Color" },
    { key: "ownership", label: "Ownership" },
    { key: "status", label: "Status" },
    { key: "vehicleSize", label: "Vehicle Size" },
    { key: "fuelType", label: "Fuel Types" },
    { key: "created_at", label: "Created" },
  ];

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: "Vehicle-List",
  });

  // ✅ Close dropdowns when clicking outside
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

  // ✅ Toggle select all rows
  const allRowsSelected =
    selectedRows.length === data.length && data.length > 0;
  const toggleSelectAllRows = () => {
    if (allRowsSelected) {
      setSelectedRows([]);
    } else {
      setSelectedRows(data.map((row) => row.id));
    }
  };

  // ✅ Toggle single row selection
  const toggleSelectRow = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  // ✅ Toggle column selection (menu stays open)
  const toggleColumn = (key) => {
    setSelectedColumns((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key],
    );
  };

  // ✅ Filter rows to print
  const visibleRows =
    selectedRows.length > 0
      ? data.filter((item) => selectedRows.includes(item.id))
      : [];

  return (
    <div className="p-6">
      {/* --- Header --- */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-700">
          Vehicle List Preview
        </h2>
        <div className="relative flex items-center gap-4">
          {/* --- Print Button --- */}
          <PrinterIcon
            onClick={visibleRows.length > 0 ? printFn : null}
            className={`h-6 w-6 cursor-pointer ${
              visibleRows.length === 0
                ? "pointer-events-none text-gray-400"
                : "text-blue-600 hover:text-green-600"
            }`}
            title={
              visibleRows.length === 0 ? "No rows selected" : "Print selected"
            }
          />

          {/* --- Settings Menu --- */}
          <div ref={dropdownRef} className="relative">
            <EllipsisVerticalIcon
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="h-6 w-6 cursor-pointer text-gray-700 hover:text-green-600"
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
                    Portrait{" "}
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
                    Landscape{" "}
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
                    Columns
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* --- Column Selector Dropdown --- */}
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
                    {col.label}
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

      {/* --- Table Preview --- */}
      <div className="overflow-x-auto rounded-md border border-gray-300 bg-white shadow-sm">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-100 text-left text-xs uppercase">
            <tr>
              <th className="px-4 py-2">
                <input
                  type="checkbox"
                  checked={allRowsSelected}
                  onChange={toggleSelectAllRows}
                  className="h-4 w-4 accent-green-600"
                />
              </th>
              {columns
                .filter((col) => selectedColumns.includes(col.key))
                .map((col) => (
                  <th key={col.key} className="px-4 py-2">
                    {col.label}
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(item.id)}
                      onChange={() => toggleSelectRow(item.id)}
                      className="h-4 w-4 accent-green-600"
                    />
                  </td>
                  {columns
                    .filter((col) => selectedColumns.includes(col.key))
                    .map((col) => (
                      <td key={col.key} className="px-4 py-2">
                        {col.key === "fuelType"
                          ? Array.isArray(item[col.key])
                            ? item[col.key].join(", ")
                            : "N/A"
                          : col.key === "created_at"
                            ? new Date(item[col.key]).toLocaleString()
                            : item[col.key]}
                      </td>
                    ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={selectedColumns.length + 1}
                  className="px-4 py-4 text-center text-gray-500"
                >
                  No vehicles found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- Print Hidden Section --- */}
      <div style={{ display: "none" }}>
        <div ref={componentRef}>
          <style>
            {`
              @page {
                size: A4 ${landscape ? "landscape" : "portrait"};
                margin: 10mm;
              }
              @media print {
                table {
                  width: 100%;
                  border-collapse: collapse;
                }
                th, td {
                  border: 1px solid #ccc;
                  padding: 6px;
                  font-size: 12px;
                }
                th {
                  background: #f2f2f2;
                }
              }
            `}
          </style>

          <div className="receipt-container">
            <h2 className="mb-2 text-center text-lg font-bold">Vehicle List</h2>
            <table className="min-w-full border-collapse border text-sm text-gray-800">
              <thead>
                <tr>
                  {columns
                    .filter((col) => selectedColumns.includes(col.key))
                    .map((col) => (
                      <th
                        key={col.key}
                        className="border px-4 py-2 text-left font-semibold"
                      >
                        {col.label}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((item, index) => (
                  <tr key={index}>
                    {columns
                      .filter((col) => selectedColumns.includes(col.key))
                      .map((col) => (
                        <td key={col.key} className="border px-4 py-2">
                          {col.key === "fuelType"
                            ? Array.isArray(item[col.key])
                              ? item[col.key].join(", ")
                              : "N/A"
                            : col.key === "created_at"
                              ? new Date(item[col.key]).toLocaleString()
                              : item[col.key]}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-4 text-right text-xs text-gray-500">
              Powered by {poweredBy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
