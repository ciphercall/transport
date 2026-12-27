import { expect, it } from "vitest";
import { expenseBillRows } from "./expenseBillRows";

it("shows every nested bill with its head, voucher and amount without duplicating trip totals", () => {
  const rows = expenseBillRows([{
    tripCode: "TP-0952", tripTitle: "Asra to Bosila", vehicleNo: "DM-44",
    vehicleArrangement: "ownVehicle", totalAmount: 800,
    data: [
      { expenseHeadName: "Driver Food Expense", voucherNo: "TV1", amount: 500 },
      { expenseHeadName: "Toll", voucherNo: "TV2", amount: 300 },
    ],
  }]);
  expect(rows).toHaveLength(2);
  expect(rows[0]).toMatchObject({ expenseHeadName: "Driver Food Expense", voucherNo: "TV1", totalAmount: 500, vehicleTypeLabel: "Own Vehicle", vehicleNo: "DM-44" });
  expect(rows[1].expenseHeadName).toBe("Toll");
  expect(rows.reduce((sum, row) => sum + row.totalAmount, 0)).toBe(800);
});

it("handles empty reports and summary rows without bill details", () => {
  expect(expenseBillRows()).toEqual([]);
  expect(expenseBillRows([{ totalAmount: 0, data: [] }])[0].totalAmount).toBe(0);
});
