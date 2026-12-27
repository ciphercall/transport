import { expect, it, vi } from "vitest";
import { completeSettlementReport } from "./completeSettlementReport";

it("fills missing trip rows while preserving the selected settlement", async () => {
  const settlement = { id: 498, expense_total: "0", fuel_total: "18000" };
  const getTrip = vi
    .fn()
    .mockResolvedValue({
      id: 958,
      expenses: [{ amount: 5679 }],
      tripFuelDetails: [{ total_amount: 25874 }],
      totals: { expenseAmount: 5679 },
      settlement: { id: 999 },
    });
  const report = await completeSettlementReport(
    { id: 958, settlement, totals: { supplierAmount: 3434 } },
    getTrip,
  );
  expect(getTrip).toHaveBeenCalledWith(958);
  expect(report.settlement).toBe(settlement);
  expect(report.totals).toEqual({ supplierAmount: 3434, expenseAmount: 5679 });
  expect(report.expenses[0].amount).toBe(5679);
});
it("uses the trip ID rather than the settlement ID for legacy records", async () => {
  const record = { id: 498, trip: { id: 958 } };
  const getTrip = vi.fn().mockResolvedValue({ id: 958, tripCode: "TP-0958" });
  expect(await completeSettlementReport(record, getTrip)).toMatchObject({
    id: 958,
    settlement: record,
  });
  expect(getTrip).toHaveBeenCalledWith(958);
});
it("does not request data when all detail arrays already exist", async () => {
  const record = {
    id: 958,
    settlement: { id: 498 },
    clients: [],
    suppliers: [],
    expenses: [],
    fuels: [],
    tripFuelDetails: [],
  };
  const getTrip = vi.fn();
  expect(await completeSettlementReport(record, getTrip)).toBe(record);
  expect(getTrip).not.toHaveBeenCalled();
});
it.each([null, { id: 999 }])(
  "keeps the settlement and marks incomplete data: %j",
  async (details) => {
    const record = { id: 958, settlement: { id: 498 } };
    expect(await completeSettlementReport(record, async () => details)).toEqual(
      { ...record, _tripDetailsUnavailable: true },
    );
  },
);
it("preserves valid settlement data when trip loading fails", async () => {
  const record = { id: 958, settlement: { id: 498 } };
  expect(
    await completeSettlementReport(record, async () => {
      throw new Error("offline");
    }),
  ).toEqual({ ...record, _tripDetailsUnavailable: true });
});
