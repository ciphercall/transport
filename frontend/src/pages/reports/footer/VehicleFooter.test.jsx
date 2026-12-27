import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import VehicleFooter from "./VehicleFooter";
import { ReportsVehicleBillPrintCols } from "../cols/ReportsVehicleBillPrintCols";

afterEach(cleanup);
const mainKey = "operation.expense.mainIssueCost";
const data = [{ operation: { expense: { mainIssueCost: 28945.83 } } }];

it.each([28945.83, 0])("uses the API's Main Cost total %s", (total) => {
  const keys = ReportsVehicleBillPrintCols.filter((column) => column.default).map((column) => column.key);
  render(<table><tfoot><VehicleFooter data={data} selectedColumns={keys} summary={{ totalMainIssueCost: total }} /></tfoot></table>);
  const cells = screen.getAllByRole("cell");
  expect(cells[6]).toHaveTextContent(total.toLocaleString());
  const span = cells.reduce((count, cell) => count + cell.colSpan, 0);
  expect(span).toBe(ReportsVehicleBillPrintCols.filter((column) => column.key !== "details" && keys.includes(column.key)).length);
  const columnIndex = ReportsVehicleBillPrintCols.findIndex((column) => column.key === mainKey);
  expect(ReportsVehicleBillPrintCols[columnIndex - 1].label).toBe("Fuel Cost");
  expect(ReportsVehicleBillPrintCols[columnIndex].render(data[0])).toBe(28945.83);
});

it("omits the Main Cost total cell when the column is unchecked", () => {
  render(<table><tfoot><VehicleFooter data={data} selectedColumns={["id", "operation.fuel.totalFuelCost"]} summary={{ totalMainIssueCost: 28945.83 }} /></tfoot></table>);
  expect(screen.getAllByRole("cell")).toHaveLength(2);
  expect(screen.queryByText("28,945.83")).not.toBeInTheDocument();
});
