import { describe, expect, it, vi } from "vitest";
import TripSuspenseSettlementService from "./TripSuspenseSettlementService";

describe("settlement detail response parsing", () => {
  const trip = {
    id: 717,
    tripCode: "TP-0717",
    settlement: { id: 497, expense: [] },
  };
  const legacy = { id: 497, trip: { id: 717 }, advance_amount: "100.00" };

  it.each([trip, { data: trip }, { data: legacy }, legacy])(
    "preserves direct and wrapped detail records: %j",
    async (body) => {
      const service = new TripSuspenseSettlementService();
      service.axios = { get: vi.fn().mockResolvedValue({ data: body }) };
      expect(await service.getOne(497)).toEqual(body.data ?? body);
      expect(service.axios.get).toHaveBeenCalledWith(
        expect.stringMatching(/trip-suspense-settlements\/497$/),
      );
    },
  );
  it.each([null, { data: null }, {}, { message: "Not found" }, []])(
    "does not turn an empty response into a report: %j",
    async (body) => {
      const service = new TripSuspenseSettlementService();
      service.axios = { get: vi.fn().mockResolvedValue({ data: body }) };
      expect(await service.getOne(498)).toBeNull();
    },
  );
  it("preserves request failures for the error state", async () => {
    const service = new TripSuspenseSettlementService();
    service.axios = {
      get: vi.fn().mockRejectedValue(new Error("Unavailable")),
    };
    await expect(service.getOne(498)).rejects.toThrow("Unavailable");
  });
});
