import { afterEach, describe, expect, it, vi } from "vitest";
import VtsFinder from "./VtsFinder";
import httpClient from "./httpClient";

describe("Finder vehicles", () => {
  afterEach(() => vi.restoreAllMocks());

  it("posts history filters and sorts GeoJSON points by timestamp", async () => {
    const request = {
      asset_id: "one",
      start_time: "2026-09-05 00:00:00",
      end_time: "2026-09-05 08:00:00",
    };
    const signal = new AbortController().signal;
    const post = vi.spyOn(VtsFinder.axios, "post").mockResolvedValue({
      data: {
        asset_id: "one",
        data: [
          {
            timestamp: "2026-09-05T02:00:00Z",
            location: { type: "Point", coordinates: [90.4, 23.8] },
            fuel_level: 42,
          },
          { timestamp: "invalid", location: null },
          {
            timestamp: "2026-09-05T01:00:00Z",
            location: { type: "Point", coordinates: [90.3, 23.7] },
          },
        ],
      },
    });
    const points = await VtsFinder.getVHistroy(request, {
      signal,
      timeout: 35000,
    });
    expect(post).toHaveBeenCalledWith("/api/v2/finder/vehicles/data", request, {
      signal,
      timeout: 35000,
    });
    expect(points).toHaveLength(2);
    expect(points[0]).toMatchObject({
      vehicleId: "one",
      recordedAt: "2026-09-05T01:00:00Z",
      longitude: 90.3,
      latitude: 23.7,
    });
  });

  it("accepts empty history and rejects malformed history responses", async () => {
    const post = vi
      .spyOn(VtsFinder.axios, "post")
      .mockResolvedValueOnce({ data: { data: [] } })
      .mockResolvedValueOnce({ data: {} });
    expect(await VtsFinder.getVHistroy({})).toEqual([]);
    await expect(VtsFinder.getVHistroy({})).rejects.toThrow(
      "unexpected history response",
    );
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("maps Finder assets for the dashboard and supports cancellation", async () => {
    const signal = new AbortController().signal;
    const get = vi.spyOn(VtsFinder.axios, "get").mockResolvedValue({
      data: { data: [{ asset_id: "asset-1", asset_name: "Truck 1" }] },
    });
    expect(await VtsFinder.getVhicle({}, { signal })).toEqual([
      { vehicleId: "asset-1", vehicleNo: "Truck 1" },
    ]);
    expect(get).toHaveBeenCalledWith("/api/v2/finder/vehicles", {
      params: {},
      signal,
      timeout: 35000,
    });
    expect(VtsFinder.axios).toBe(httpClient);
  });

  it("accepts an empty fleet and rejects unexpected response shapes", async () => {
    const get = vi.spyOn(VtsFinder.axios, "get");
    get.mockResolvedValueOnce({ data: { data: [] } });
    expect(await VtsFinder.getVhicle()).toEqual([]);
    get.mockResolvedValueOnce({ data: "<html>Missing proxy</html>" });
    await expect(VtsFinder.getVhicle()).rejects.toThrow(
      "unexpected vehicle list",
    );
  });

  it("propagates API failures for the dashboard retry state", async () => {
    const error = new Error("Unauthorized");
    vi.spyOn(VtsFinder.axios, "get").mockRejectedValue(error);
    await expect(VtsFinder.getVhicle()).rejects.toBe(error);
  });

  it("posts selected asset IDs and converts GeoJSON locations", async () => {
    const signal = new AbortController().signal;
    const post = vi.spyOn(VtsFinder.axios, "post").mockResolvedValue({
      data: {
        data: [
          {
            asset_id: "one",
            location: { type: "Point", coordinates: [90.4, 23.8] },
            timestamp: "2026-09-08T12:38:12.000Z",
            speed: 0,
            moving: false,
            fuel: 91.24,
          },
          { asset_id: "two", location: null },
        ],
      },
    });
    const result = await VtsFinder.getLiveLocation(["one", "two"], { signal });
    expect(post).toHaveBeenCalledWith(
      "/api/v2/finder/vehicles/location",
      { asset_ids: ["one", "two"] },
      { signal, timeout: 35000 },
    );
    expect(result[0]).toMatchObject({
      vehicleId: "one",
      longitude: 90.4,
      latitude: 23.8,
      recordedAt: "2026-09-08T12:38:12.000Z",
    });
    expect(result[0]).toMatchObject({
      moving: false,
      speed: 0,
      fuelLevel: 91.24,
    });
    expect(result[1]).toMatchObject({
      vehicleId: "two",
      longitude: null,
      latitude: null,
    });
  });

  it("skips empty selections and rejects malformed locations", async () => {
    const post = vi.spyOn(VtsFinder.axios, "post");
    expect(await VtsFinder.getLiveLocation([])).toEqual([]);
    expect(post).not.toHaveBeenCalled();
    post.mockResolvedValue({ data: {} });
    await expect(VtsFinder.getLiveLocation(["one"])).rejects.toThrow(
      "unexpected location response",
    );
  });
});

describe("Finder Laravel transport", () => {
  it("sends the ERP token to the configured backend without any Finder credential", async () => {
    const previousAdapter = httpClient.defaults.adapter;
    const previousToken = localStorage.getItem("token");
    const adapter = vi.fn(async (config) => ({
      data: { data: [] },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    }));
    httpClient.defaults.adapter = adapter;
    localStorage.setItem("token", "erp-test-token");
    try {
      await VtsFinder.getVhicle();
      const config = adapter.mock.calls[0][0];
      expect(config.url).toBe("/api/v2/finder/vehicles");
      expect(config.baseURL).toBe(httpClient.defaults.baseURL);
      expect(config.headers.Authorization).toBe("Bearer erp-test-token");
      expect(config.timeout).toBe(35000);
    } finally {
      httpClient.defaults.adapter = previousAdapter;
      if (previousToken === null) localStorage.removeItem("token");
      else localStorage.setItem("token", previousToken);
    }
  });

  it("does not expire the ERP session when Laravel reports a Finder token error", async () => {
    const previousAdapter = httpClient.defaults.adapter;
    const onUnauthorized = vi.fn();
    window.addEventListener("auth:unauthorized", onUnauthorized);
    httpClient.defaults.adapter = async () => {
      throw { response: { status: 502, data: { code: "finder_auth_failed" } } };
    };
    try {
      await expect(VtsFinder.getVhicle()).rejects.toMatchObject({
        response: { status: 502 },
      });
      expect(onUnauthorized).not.toHaveBeenCalled();
    } finally {
      httpClient.defaults.adapter = previousAdapter;
      window.removeEventListener("auth:unauthorized", onUnauthorized);
    }
  });
});
