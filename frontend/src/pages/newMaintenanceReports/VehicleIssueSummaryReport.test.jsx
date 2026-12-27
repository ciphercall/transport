import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import "@/i18n/i18n";
import VehicleIssueSummaryReport from "./VehicleIssueSummaryReport";

const { print } = vi.hoisted(() => ({ print: vi.fn() }));
vi.mock("react-to-print", () => ({ useReactToPrint: () => print }));
afterEach(cleanup);

const report = {
  vehicle: { vehicleId: 125, vehicleNo: "DM-CH-15-7925" },
  period: { from: null, to: null },
  issueCount: 4,
  materials: {
    issued: { lines: 11, qty: 11, cost: 77800 },
    returned: { lines: 0, qty: 0, amount: 0 },
  },
  diesel: {
    issued: { lines: 1, qty: 1, cost: 135 },
    returned: { lines: 0, qty: 0, amount: 0 },
  },
  totals: {
    issueCost: 77935, returnQty: 0, returnAmount: 0, netCost: 77935,
    withDiesel: { issueCost: 77935, returnAmount: 0, netCost: 77935 },
    withoutDiesel: { netIssueCost: 77800 },
  },
};

it("renders the supplied vehicle summary, nested issue details and PDF control", () => {
  render(<VehicleIssueSummaryReport report={report} />);
  const tables = within(document.querySelector(".print\\:hidden")).getAllByRole("table");
  const rows = within(tables[1]).getAllByRole("row");
  expect(within(rows[2]).getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
    "Materials", "11", "11", "77,800", "0", "0", "0", "77,800",
  ]);
  expect(within(rows[3]).getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
    "Diesel", "1", "1", "135", "0", "0", "0", "135",
  ]);
  const totals = tables[0].querySelector("tfoot");
  expect(within(totals).getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
    "Total:", "", "4", "77,800", "135", "0", "0", "77,935", "77,800", "77,935",
  ]);
  expect(screen.getAllByText(/Period: All dates/)[0]).toBeInTheDocument();
  for (const label of ["Prepared By", "Approved By", "Checked By"]) {
    expect(screen.getAllByText(label)[0]).toBeInTheDocument();
  }
  fireEvent.click(document.querySelector("svg.text-blue-600"));
  expect(print).toHaveBeenCalledTimes(1);
});

it("subtracts returns in category details and preserves the server's net totals", () => {
  render(<VehicleIssueSummaryReport report={{
    ...report,
    materials: { ...report.materials, returned: { lines: 1, qty: 1, amount: 800 } },
    totals: { ...report.totals, returnAmount: 800, withoutDiesel: { netIssueCost: 77000 }, withDiesel: { netCost: 77135 } },
  }} />);
  expect(screen.getAllByText("77,000")).toHaveLength(6);
  expect(screen.getAllByText("77,135")).toHaveLength(4);
});

it("toggles issue details in both the preview and printable report", () => {
  render(<VehicleIssueSummaryReport report={report} />);
  expect(screen.getAllByText("Issue / Return Details")).toHaveLength(2);
  fireEvent.click(document.querySelector("svg.text-gray-400"));
  fireEvent.click(screen.getByText("Columns"));
  const option = screen.getAllByText("Issue / Return Details").find((element) => element.tagName === "LI");
  fireEvent.click(option);
  expect(document.querySelectorAll(".vehicle-issue-table")).toHaveLength(0);
  expect(screen.getAllByText("Issue / Return Details")).toHaveLength(1);
  fireEvent.click(option);
  expect(document.querySelectorAll(".vehicle-issue-table")).toHaveLength(2);
});
