import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import "@/i18n/i18n";
import VehicleIssueSummaryReport from "./VehicleIssueSummaryReport";
import { maintenanceIssueTotals } from "./DetailedMaintenanceReport";
vi.mock("react-to-print", () => ({ useReactToPrint: () => vi.fn() }));
afterEach(cleanup);

const costs = [
  0, 3386.59, 23000, 8550, 51.39, 47496.54, 23748.27, 0, 23748.27, 159964.77,
];
const report = {
  vehicle: { vehicleId: 80, vehicleNo: "DM-TA-24-5709" },
  period: { from: null, to: null },
  type: "all",
  pageTotals: { issueCost: 289945.83, dieselCost: 0, returnAmount: 23748.27 },
  issues: costs.map((cost, index) => ({
    issueNo: [
      "MI-261200785",
      "MI-261200333",
      "MI-261200249",
      "MI-261200123",
      "MI-261101694",
      "MI-261101682",
      "MI-261101665",
      "MI-261101608",
      "MI-261101041",
      "MI-261100695",
    ][index],
    issueDate: "2026-11-23",
    status: "completed",
    sector: "Transport (Farm)",
    driverId: 2167,
    mechanicId: 388,
    oddoMeter: index % 2 ? null : 287302,
    totals: {
      issueCost: cost,
      dieselCost: 0,
      mainCost: cost,
      returnAmount: index === 6 ? 23748.27 : 0,
    },
    items: [
      {
        productId: 143,
        productName: index === 0 ? "Clutch Plate" : "Vehicle Tyre",
        unit: "Pcs",
        batchNo: "B26143-00006",
        serialNo: "66263060623-MRF",
        isDiesel: false,
        issuedQty: 1,
        unitCost: cost,
        issueCost: cost,
        returnedQty: index === 6 ? 1 : 0,
        returnedAmount: index === 6 ? 23748.27 : 0,
        returns:
          index === 6
            ? [
                {
                  returnNo: "MR-26110210",
                  returnDate: "2026-11-23",
                  returnedQty: 1,
                  amount: 23748.27,
                },
              ]
            : [],
      },
    ],
  })),
};

report.issues[1].items = [
  [521, "Filter Diesel 9451037409-8F8 TATA", "B26521-00003", 332],
  [4550, "Filter Air BA 32030S/AB 329 G", "B264550-00003", 2625.42],
  [637, "Filter oil 278609119902 Tata", "B26637-00003", 429.17],
].map(([productId, productName, batchNo, cost]) => ({
  productId,
  productName,
  batchNo,
  isDiesel: false,
  unit: "Pcs",
  issuedQty: 1,
  unitCost: cost,
  issueCost: cost,
  returnedQty: 0,
  returnedAmount: 0,
  returns: [],
}));
report.issues[9].items = [
  {
    ...report.issues[9].items[0],
    batchNo: "B26143-00007",
    serialNo: "B305411326-CEAT",
    issueCost: 23748.27,
    unitCost: 23748.27,
  },
  {
    ...report.issues[9].items[0],
    batchNo: "B26143-00005",
    serialNo:
      "JF063525-CEAT, 66299282625-MRF, DF305025-CEAT, OB205025-CEAT, HP493625-CEAT, 66028132925-MRF",
    issuedQty: 6,
    unitCost: 22702.75,
    issueCost: 136216.5,
  },
];

it("uses supplied page totals, subtracts returns once and prints issue/item/return details", () => {
  render(<VehicleIssueSummaryReport report={report} />);
  const print = document.querySelector(".print-section");
  expect(
    within(print).getAllByText("289,945.83").length,
  ).toBeGreaterThanOrEqual(2);
  expect(
    within(print).getAllByText("266,197.56").length,
  ).toBeGreaterThanOrEqual(2);
  expect(
    print.querySelector(".maintenance-issue-lines tfoot"),
  ).toHaveTextContent("266,197.56");
  expect(
    print.querySelector(".maintenance-issue-report > tfoot"),
  ).toHaveTextContent("289,945.83");
  expect(within(print).getByText("MI-261101665")).toBeInTheDocument();
  expect(within(print).getByText(/MR-26110210/)).toBeInTheDocument();
  expect(print.textContent).toContain("66263060623-MRF");
  expect(print.textContent).toContain("Clutch Plate");
  expect(print.querySelectorAll(".maintenance-issue-info")).toHaveLength(10);
  expect(
    print.querySelector(".maintenance-issue-lines tbody").children,
  ).toHaveLength(13);
  if (process.env.MAINTENANCE_PREVIEW) {
    const css = readdirSync("dist/assets")
      .filter((name) => /^index-.*\.css$/.test(name))
      .map((name) => readFileSync(`dist/assets/${name}`, "utf8"))
      .join("\n");
    const detailsCss = readFileSync(
      "src/pages/newMaintenanceReports/vehicleIssueSummaryReport.css",
      "utf8",
    );
    writeFileSync(
      "/tmp/maintenance-new-print.html",
      `<html><meta charset="utf-8"><style>${css}\n${detailsCss}</style>${print.outerHTML}</html>`,
    );
  }
});

it("preserves zero totals and does not subtract item return records again", () => {
  expect(maintenanceIssueTotals(report)).toEqual({
    gross: 289945.83,
    diesel: 0,
    returned: 23748.27,
    net: 266197.56,
  });
  expect(
    maintenanceIssueTotals({
      ...report,
      pageTotals: { issueCost: 0, dieselCost: 0, returnAmount: 0 },
    }),
  ).toEqual({ gross: 0, diesel: 0, returned: 0, net: 0 });
});

it("supports multiple item lines and null serial/odometer values", () => {
  const next = {
    ...report,
    issues: [
      {
        ...report.issues[0],
        oddoMeter: null,
        items: [
          report.issues[0].items[0],
          {
            ...report.issues[0].items[0],
            productId: 521,
            productName: "Filter Diesel 9451037409-8F8 TATA",
            serialNo: null,
          },
        ],
      },
    ],
  };
  render(<VehicleIssueSummaryReport report={next} />);
  const print = document.querySelector(".print-section");
  expect(
    print.querySelector(".maintenance-issue-lines tbody").children,
  ).toHaveLength(2);
  expect(print.textContent).toContain("Filter Diesel 9451037409-8F8 TATA");
  expect(print.textContent).not.toMatch(/undefined|NaN/);
});
