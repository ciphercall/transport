const numeric = (value) =>
  value === null ||
  value === undefined ||
  value === "" ||
  !Number.isFinite(Number(value))
    ? null
    : Number(value);
const sum = (rows, key) =>
  Array.isArray(rows)
    ? rows.reduce(
        (total, row) => total + Math.round((numeric(row?.[key]) ?? 0) * 100),
        0,
      ) / 100
    : null;
const calculate = (values, operation) =>
  values.some((value) => value === null)
    ? null
    : Math.round(operation(...values) * 100) / 100;

// Trip accounts and settlement accounts are separate ledgers. Never substitute
// a settlement's fuel/expense total for the trip's corresponding total.
export function tripReportTotals(trip = {}) {
  const t = trip.totals || {};
  const customer =
    numeric(t.customerBillAmount) ??
    (Array.isArray(trip.clients)
      ? sum(
          trip.clients.flatMap((client) => client?.ClientBill || []),
          "amount",
        )
      : numeric(trip.customer?.customerBillSummary?.totalAmount));
  const supplier = numeric(t.supplierAmount) ?? sum(trip.suppliers, "amount");
  const expense = numeric(t.expenseAmount) ?? sum(trip.expenses, "amount");
  const outsideFuel =
    numeric(t.outSidefuelAmount) ?? sum(trip.tripFuelDetails, "total_amount");
  const insideFuel =
    numeric(t.inSidefuelAmount) ?? sum(trip.fuels, "total_cost");
  const outsideQty =
    numeric(t.outSidefuelQty) ?? sum(trip.tripFuelDetails, "fuel_qty");
  const insideQty = numeric(t.insideSidefuelQty) ?? sum(trip.fuels, "quantity");
  const suspense = numeric(trip.tripSuspensAmount);
  const start = numeric(trip.vehicle?.odometerStart);
  const end = numeric(trip.vehicle?.odometerEnd);
  const distance =
    start !== null && end !== null
      ? end - start
      : numeric(trip.fuelCalculation?.trip_km);
  const fuelQty = calculate([outsideQty, insideQty], (a, b) => a + b);
  return {
    customer,
    supplier,
    expense,
    outsideFuel,
    insideFuel,
    outsideQty,
    insideQty,
    suspense,
    distance,
    fuelQty,
    totalBill: calculate([customer, supplier], (a, b) => a - b),
    grossTotal: calculate(
      [customer, supplier, expense, outsideFuel, insideFuel],
      (a, b, c, d, e) => a - b - c - d - e,
    ),
    expenseAfterSuspense: calculate(
      [expense, outsideFuel, suspense],
      (a, b, c) => a + b - c,
    ),
    litersPerKm: distance > 0 && fuelQty !== null ? fuelQty / distance : null,
    kmPerLiter: fuelQty > 0 && distance !== null ? distance / fuelQty : null,
  };
}
