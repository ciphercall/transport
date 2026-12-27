export const ReportsVehicleBillPrintCols = [
  { key: "id", label: "ID", default: true },
  // custom rendering required
  { key: "details", label: "Details", default: false },
  { key: "tVehicleNo", label: "Vehicle No", default: true },
  { key: "companyName", label: "Company", default: false },
  { key: "cStatus", label: "Status", default: true },
  { key: "totalOdometer", label: "T-Odo", default: true },
  {
    key: "kmpl",
    label: "KMPL",
    default: true,
    render: (row) => {
      const totalKm = Number(row?.totalOdometer || 0);

      const totalFuel = Number(row?.operation?.fuel?.totalFuelQty || 0);

      if (!totalFuel) {
        return "0.00";
      }

      return (totalKm / totalFuel).toFixed(2);
    },
  },
  {
    key: "skmpl",
    label: "S-KMPL",
    default: true,
  },
  { key: "vehicleTypeName", label: "Type", default: true },
  { key: "ownership", label: "Ownership", default: false },
  { key: "regNo", label: "Registration No", default: false },
  { key: "status", label: "Status", default: false },
  { key: "capacity", label: "Capacity ", default: false },
  { key: "chassisNumber", label: "Chassis No", default: false },
  { key: "engineNo", label: "Engine No", default: false },
  { key: "fuelTankCapacity", label: "Tank Capa.", default: false },
  { key: "numberPlate", label: "Number Plate", default: false },
  { key: "operation.income.totalIncome", label: "Income", default: true },
  {
    key: "operation.expense.supplierBillExpense",
    label: "Supplier Exp.",
    default: true,
  },
  {
    key: "operation.expense.tripExpense",
    label: "Trip Exp.",
    default: true,
  },
  {
    key: "operation.fuel.totalFuelQty",
    label: "Fuel Qty",
    default: true,
  },
  {
    key: "operation.fuel.totalFuelCost",
    label: "Fuel Cost",
    default: true,
  },
  {
    key: "operation.expense.mainIssueCost",
    label: "Main Cost",
    default: true,
    render: (row) => row?.operation?.expense?.mainIssueCost ?? 0,
  },
  {
    key: "operation.expense.totalExpense",
    label: "Total Expense",
    default: true,
  },
  { key: "operation.profitLoss", label: "Profit / Loss", default: true },

  // custom rendering required
  { key: "details", label: "Details", default: true },
];

export const filtersTitles = [
  { key: "fuelType", label: "Fuel Type" },
  { key: "ownership", label: "Ownership" },
  { key: "vehicle_id", label: "Vehicle" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "tripType", label: "Trip Type" },
  { key: "search", label: "search" },
  { key: "vehicleArrangement", label: "Arrangement" },
];
