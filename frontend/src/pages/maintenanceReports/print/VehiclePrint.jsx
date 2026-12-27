import React from "react";

export default function VehiclePrint({ data = [], filters }) {

  const formatMoney = (value) => {
    const amount = Number(value || 0);

    return amount.toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatNumber = (value) => {
    const amount = Number(value || 0);

    return amount.toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatTripCode = (trip) => {
    const id = trip?.id || trip?.tripId || "";

    if (!id) return "-";

    return `TP-${String(id).padStart(4, "0")}`;
  };

  const formatTripTitle = (trip) => {
    const code = formatTripCode(trip);
    const title = trip?.tripTitle || "-";

    return `${code} | ${title}`;
  };

  const totals = data.reduce(
    (acc, row) => {
      const operation = row.operation || {};
      const income = operation.income || {};
      const expense = operation.expense || {};
      const fuel = operation.fuel || {};

      acc.trips += Number(operation.totalTrip || 0);
      acc.income += Number(income.totalIncome || 0);
      acc.supplierExp += Number(expense.supplierBillExpense || 0);
      acc.tripExp += Number(expense.tripExpense || 0);
      acc.fuelQty += Number(fuel.totalFuelQty || 0);
      acc.fuelCost += Number(fuel.totalFuelCost || 0);
      acc.totalExp += Number(expense.totalExpense || 0);
      acc.profitLoss += Number(operation.profitLoss || 0);

      return acc;
    },
    {
      trips: 0,
      income: 0,
      supplierExp: 0,
      tripExp: 0,
      fuelQty: 0,
      fuelCost: 0,
      totalExp: 0,
      profitLoss: 0,
    },
  );
  return (
    <div className="text-black p-6 text-[12px] print:p-0">
      {/* Header */}
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold">Own Vehicle Report</h2>
        <p className="text-xs">Trip Billing রিপোর্ট</p>
      </div>

      <div className="pb-2">
        {filters?.start_date && filters?.end_date && (
          <p className="text-sm">
            <span className="font-medium">Search Date:</span>{" "}
            {new Date(filters.start_date).toLocaleDateString("en-BD")} to{" "}
            {new Date(filters.end_date).toLocaleDateString("en-BD")}
          </p>
        )}
      </div>
      {data.length > 0 && (
        <div className="">
          <table className="print-table w-full border-collapse text-sm">
            <thead>
              <tr className="text-left">
                <th className="border px-2 py-2">SL</th>
                <th className="border px-2 py-2">Vehicle</th>
                <th className="border px-2 py-2">Company</th>
                <th className="border px-2 py-2">Type</th>
                <th className="border px-2 py-2 text-right">Trips</th>
                <th className="border px-2 py-2 text-right">Income</th>
                <th className="border px-2 py-2 text-right">Supplier Exp.</th>
                <th className="border px-2 py-2 text-right">Trip Exp.</th>
                <th className="border px-2 py-2 text-right">Fuel Qty</th>
                <th className="border px-2 py-2 text-right">Fuel Cost</th>
                <th className="border px-2 py-2 text-right">Total Expense</th>
                <th className="border px-2 py-2 text-right">Profit / Loss</th>
              </tr>
            </thead>

            <tbody>
              {data?.map((row, index) => {
                const operation = row.operation || {};
                const income = operation.income || {};
                const expense = operation.expense || {};
                const fuel = operation.fuel || {};

                return (
                  <React.Fragment key={row.id || index}>
                    <tr>
                      <td className="border px-2 py-1">{index + 1}</td>
                      <td className="border px-2 py-1">
                        <div className="font-semibold">
                          {row.tVehicleNo || "-"}
                        </div>
                        <div className="text-xs">
                          {row.regNo || row.numberPlate || "-"}
                        </div>
                      </td>
                      <td className="border px-2 py-1">
                        {row.companyName || "-"}
                      </td>
                      <td className="border px-2 py-1">
                        {row.vehicleTypeName || "-"}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {operation.totalTrip || 0}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {formatMoney(income.totalIncome)}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {formatMoney(expense.supplierBillExpense)}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {formatMoney(expense.tripExpense)}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {formatNumber(fuel.totalFuelQty)}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {formatMoney(fuel.totalFuelCost)}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {formatMoney(expense.totalExpense)}
                      </td>
                      <td className="border px-2 py-1 text-right font-semibold">
                        {formatMoney(operation.profitLoss)}
                      </td>
                    </tr>

                    {(row.details?.trips || []).length > 0 && (
                      <tr>
                        <td className="border px-2 py-2"></td>
                        <td colSpan="11" className="border px-2 py-2">
                          <div className="mb-1 font-semibold">Trip Details</div>

                          <table className="w-full border-collapse text-xs">
                            <thead>
                              <tr>
                                <th className="border px-2 py-1 text-left">
                                  Trip
                                </th>
                                <th className="border px-2 py-1 text-left">
                                  Date
                                </th>
                                <th className="border px-2 py-1 text-left">
                                  Driver
                                </th>
                                <th className="border px-2 py-1 text-left">
                                  Customer
                                </th>
                                <th className="border px-2 py-1 text-right">
                                  Qty
                                </th>
                                <th className="border px-2 py-1 text-left">
                                  Status
                                </th>
                              </tr>
                            </thead>

                            <tbody>
                              {(row.details?.trips || []).map((trip) => (
                                <tr key={trip.id}>
                                  <td className="border px-2 py-1">
                                    {formatTripTitle(trip)}
                                  </td>
                                  <td className="border px-2 py-1">
                                    {trip.startDateTime || "-"}
                                  </td>
                                  <td className="border px-2 py-1">
                                    {trip.driverName || "-"}
                                  </td>
                                  <td className="border px-2 py-1">
                                    {trip.customerName || "-"}
                                  </td>
                                  <td className="border px-2 py-1 text-right">
                                    {formatNumber(trip.qty)}
                                  </td>
                                  <td className="border px-2 py-1 capitalize">
                                    {trip.status || "-"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="font-bold">
                <td colSpan="4" className="border px-2 py-2 text-right">
                  Total
                </td>

                <td className="border px-2 py-2 text-right">{totals.trips}</td>

                <td className="border px-2 py-2 text-right">
                  {formatMoney(totals.income)}
                </td>

                <td className="border px-2 py-2 text-right">
                  {formatMoney(totals.supplierExp)}
                </td>

                <td className="border px-2 py-2 text-right">
                  {formatMoney(totals.tripExp)}
                </td>

                <td className="border px-2 py-2 text-right">
                  {formatNumber(totals.fuelQty)}
                </td>

                <td className="border px-2 py-2 text-right">
                  {formatMoney(totals.fuelCost)}
                </td>

                <td className="border px-2 py-2 text-right">
                  {formatMoney(totals.totalExp)}
                </td>

                <td className="border px-2 py-2 text-right">
                  {formatMoney(totals.profitLoss)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}