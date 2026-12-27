import React, { useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon, EllipsisVerticalIcon } from "@heroicons/react/24/solid";

export default function TablePrint({
  title = "Report",
  data = [],
  columns = [],
  poweredBy = "PPHL Transport",
  defaultOrientation = "portrait",
}) {
  const componentRef = useRef();

  // ✅ Fix 1: use col.default !== false (matches your column definitions)
  const defaultCols = columns
    .filter((col) => col.default !== false)
    .map((col) => col.key);

  const [selectedCols, setSelectedCols] = useState(defaultCols);
  const [orientation, setOrientation] = useState(defaultOrientation);
  const [showMenu, setShowMenu] = useState(false);

  // ✅ Fix 2: namespace storage keys by title so multiple tables don't collide
  useEffect(() => {
    const savedCols = localStorage.getItem(`print-cols-${title}`);
    const savedOrientation = localStorage.getItem(`print-orientation-${title}`);

    if (savedCols) setSelectedCols(JSON.parse(savedCols));
    if (savedOrientation) setOrientation(savedOrientation);
  }, [title]);

  useEffect(() => {
    localStorage.setItem(`print-cols-${title}`, JSON.stringify(selectedCols));
  }, [selectedCols, title]);

  useEffect(() => {
    localStorage.setItem(`print-orientation-${title}`, orientation);
  }, [orientation, title]);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: title,
  });

  const visibleCols = columns.filter((col) => selectedCols.includes(col.key));

  return (
    <div className="relative">
      {/* TOP BAR */}
      <div className="mb-3 flex items-center justify-between print:hidden">
        <h2 className="text-lg font-semibold">{title}</h2>

        <div className="flex items-center gap-3">
          <PrinterIcon
            onClick={handlePrint}
            className="h-6 w-6 cursor-pointer text-blue-600 hover:text-green-600"
          />

          {/* 3 DOT MENU */}
          <div className="relative">
            <EllipsisVerticalIcon
              onClick={() => setShowMenu((prev) => !prev)}
              className="h-6 w-6 cursor-pointer"
            />

            {showMenu && (
              <div className="absolute right-0 z-20 mt-2 w-56 rounded border bg-white p-3 shadow-md">
                {/* ORIENTATION */}
                <h4 className="mb-1 text-xs font-semibold">Orientation</h4>

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="radio"
                    checked={orientation === "portrait"}
                    onChange={() => setOrientation("portrait")}
                  />
                  Portrait
                </label>

                <label className="mb-2 flex items-center gap-2 text-xs">
                  <input
                    type="radio"
                    checked={orientation === "landscape"}
                    onChange={() => setOrientation("landscape")}
                  />
                  Landscape
                </label>

                <hr className="my-2" />

                {/* COLUMN SELECT */}
                <h4 className="mb-1 text-xs font-semibold">Columns</h4>

                <button
                  className="mb-1 w-full rounded p-1 text-left text-xs hover:bg-gray-100"
                  onClick={() => setSelectedCols(columns.map((c) => c.key))}
                >
                  Select All
                </button>

                <button
                  className="mb-2 w-full rounded p-1 text-left text-xs hover:bg-gray-100"
                  // ✅ Fix 3: Reset to default (cols where default !== false)
                  onClick={() => setSelectedCols(defaultCols)}
                >
                  Reset Default
                </button>

                <div className="max-h-40 space-y-1 overflow-auto">
                  {columns.map((col) => (
                    <label
                      key={col.key}
                      className="flex items-center gap-2 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCols.includes(col.key)}
                        onChange={() => {
                          setSelectedCols((prev) =>
                            prev.includes(col.key)
                              ? prev.filter((c) => c !== col.key)
                              : [...prev, col.key],
                          );
                        }}
                      />
                      {col.label}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SCREEN TABLE */}
      <div className="overflow-auto print:hidden">
        <table className="min-w-full border text-sm">
          <thead className="bg-gray-100">
            <tr>
              {visibleCols.map((col) => (
                <th key={col.key} className="border px-2 py-1 text-left">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                {visibleCols.map((col) => (
                  <td key={col.key} className="border px-2 py-1">
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PRINT SECTION */}
      <div className="hidden print:block">
        <div ref={componentRef} className="p-4 text-sm">
          <style>{`
            @page { size: A4 ${orientation}; margin: 8mm; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #000; padding: 6px; }
            th { background: #eee; }
          `}</style>

          <h2 className="mb-2 text-center font-bold">{title}</h2>

          <table>
            <thead>
              <tr>
                {visibleCols.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  {visibleCols.map((col) => (
                    <td key={col.key}>{row[col.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-4 text-right text-xs">Powered by {poweredBy}</p>
        </div>
      </div>
    </div>
  );
}
