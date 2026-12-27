import { expect, it } from "vitest";
import { tripReportTotals } from "./tripReportTotals";

it("matches every calculation shown in the reference trip", () => {
  const result = tripReportTotals({
    vehicle: { odometerStart: "1212", odometerEnd: "1500" },
    tripSuspensAmount: "2424",
    totals: {
      customerBillAmount: "1224",
      supplierAmount: "3434",
      expenseAmount: "5679",
      outSidefuelAmount: "25874",
      inSidefuelAmount: "0",
      outSidefuelQty: "243",
      insideSidefuelQty: "0",
    },
  });
  expect(result).toMatchObject({
    totalBill: -2210,
    grossTotal: -33763,
    expenseAfterSuspense: 29129,
    distance: 288,
    fuelQty: 243,
  });
  expect(result.litersPerKm.toFixed(2)).toBe("0.84");
  expect(result.kmPerLiter.toFixed(2)).toBe("1.19");
});

it("preserves real zero totals and never counts calculated fuel cost twice", () => {
  const result = tripReportTotals({
    totals: {
      customerBillAmount: 0,
      supplierAmount: 0,
      expenseAmount: 0,
      outSidefuelAmount: 0,
      inSidefuelAmount: 0,
      outSidefuelQty: 0,
      insideSidefuelQty: 0,
    },
    fuelCalculation: { trip_fuel_total_cost: "35029" },
  });
  expect(result.grossTotal).toBe(0);
  expect(result.kmPerLiter).toBeNull();
});

it("derives missing totals from trip records without using settlement values", () => {
  const result = tripReportTotals({
    clients: [{ ClientBill: [{ amount: ".10" }, { amount: ".20" }] }],
    suppliers: [],
    expenses: [{ amount: ".10" }],
    fuels: [],
    tripFuelDetails: [],
    tripSuspensAmount: 0,
    settlement: { expense_total: 9999, fuel_total: 9999 },
  });
  expect(result.customer).toBe(0.3);
  expect(result.grossTotal).toBe(0.2);
  expect(result.expenseAfterSuspense).toBe(0.1);
});

it("shows missing inputs as unknown and avoids dividing by zero", () => {
  expect(tripReportTotals()).toMatchObject({
    customer: null,
    expense: null,
    outsideFuel: null,
    grossTotal: null,
    expenseAfterSuspense: null,
    litersPerKm: null,
    kmPerLiter: null,
  });
});
