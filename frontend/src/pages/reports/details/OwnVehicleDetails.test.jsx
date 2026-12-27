import React from "react";
import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import OwnVehicleDetails from "./OwnVehicleDetails";

it("renders long trip details within the visible column count without losing rows", () => {
  const trips = Array.from({ length: 40 }, (_, index) => ({ id: index + 1, tripTitle: `Trip-${index + 1}`, tripCode: `TP-${index + 1}`, startDateTime: "2026-04-03 15:37:00", unloadDateTime: "2026-04-09 05:29:00", driverName: "Md. Ruul sheikh", helperName: "Hamidul Islam", customerName: "Chattogram Depot", supplierName: "Peoples PPHL", qty: 14.5 }));
  const html = renderToStaticMarkup(<div className="print-section"><table className="report-print-table vehicle-ledger-print"><thead><tr>{Array.from({ length: 14 }, (_, i) => <th key={i}>Column {i + 1}</th>)}</tr></thead><tbody><tr>{Array.from({ length: 14 }, (_, i) => <td key={i}>Summary</td>)}</tr><OwnVehicleDetails item={{ details: { trips } }} selectedColumns={Array(15).fill("details")} columnCount={14} /></tbody><tfoot><tr><td colSpan={14}>Final totals</td></tr></tfoot></table></div>);
  expect(html).toContain('colSpan="13"');
  expect(html).toContain("Trip-40");
  if (process.env.LEDGER_PREVIEW) {
    const source = readFileSync("src/pages/tp-vehicle/prints/PrintTable.jsx", "utf8");
    const css = source.slice(source.indexOf("@media print {"), source.indexOf("@media screen {"));
    writeFileSync("/tmp/vehicle-ledger-pagination.html", `<html><style>@page{size:A4;margin:6mm}body{font-family:Arial}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:5px;font-size:10px}${css}</style>${html}</html>`);
  }
});
