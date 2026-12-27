import { describe, expect, it } from "vitest";
import axios from "axios";
import NewMaintenanceService from "./new-maintenance-service";

describe("NewMaintenanceService", () => {
  it("sends vehicle and report filters with encoded query parameters", async () => {
    const service = new NewMaintenanceService();
    let requestedUrl;
    const report = { data: [{ job_id: 1 }], summary: { totalAmount: 0 } };
    service.axios = axios.create({
      adapter: async (config) => {
        requestedUrl = axios.getUri(config);
        return { data: report, status: 200, statusText: "OK", headers: {}, config };
      },
    });
    const result = await service.getAll({
      vehicleId: 129,
      vehicleNo: "DM-DA 12-0919",
      startDate: "2026-12-01",
      minCost: 0,
      search: "",
      workshopId: undefined,
    });
    const url = new URL(requestedUrl, "http://localhost");
    expect(url.pathname).toBe("/api/v2/vehicle-issue-details");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      vehicleId: "129",
      vehicleNo: "DM-DA 12-0919",
      startDate: "2026-12-01",
      minCost: "0",
    });
    expect(result).toEqual(report);
  });

  it("passes request failures back to the form's error handler", async () => {
    const service = new NewMaintenanceService();
    service.axios = axios.create({
      adapter: async () => { throw new Error("Server unavailable"); },
    });
    await expect(service.getAll({ vehicleId: 129 })).rejects.toThrow("Server unavailable");
  });
});
