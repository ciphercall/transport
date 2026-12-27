import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import VtsFinder from "@/services/VtsFinder";
import useFinderHistory, { historyRequest } from "./useFinderHistory";

afterEach(() => vi.restoreAllMocks());
const start = "2026-09-05T00:00:00";
const end = "2026-09-05T08:00:00";

it("formats the exact Finder body including seconds", () => {
  expect(historyRequest("AYSULX2", start, end)).toEqual({ asset_id: "AYSULX2", start_time: "2026-09-05 00:00:00", end_time: "2026-09-05 08:00:00" });
  expect(historyRequest("one", "2026-09-05T01:00", "2026-09-05T02:00").start_time).toBe("2026-09-05 01:00:00");
});

it("cancels old date requests and ignores late responses", async () => {
  let resolveFirst;
  const get = vi.spyOn(VtsFinder, "getVHistroy")
    .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
    .mockResolvedValueOnce([{ recordedAt: "new" }]);
  const { result, rerender } = renderHook(({ to }) => useFinderHistory("one", to, true), { initialProps: { to: ["2026-09-05"] } });
  const signal = get.mock.calls[0][1].signal;
  rerender({ to: ["2026-09-06"] });
  expect(signal.aborted).toBe(true);
  await waitFor(() => expect(result.current.points).toEqual([{ recordedAt: "new" }]));
  await act(async () => resolveFirst([{ recordedAt: "old" }]));
  expect(result.current.points).toEqual([{ recordedAt: "new" }]);
  rerender({ to: [] });
  expect(result.current.points).toEqual([]);
  expect(get).toHaveBeenCalledTimes(2);
});

it("skips live mode and missing vehicles", () => {
  const get = vi.spyOn(VtsFinder, "getVHistroy");
  const { rerender } = renderHook(({ id, enabled }) => useFinderHistory(id, ["2026-09-05"], enabled), { initialProps: { id: "one", enabled: false } });
  rerender({ id: undefined, enabled: true });
  expect(get).not.toHaveBeenCalled();
});

it("fetches each selected day separately and keeps successful days on partial failure", async () => {
  const point = { recordedAt: "2026-09-05T12:00:00Z" };
  const get = vi.spyOn(VtsFinder, "getVHistroy").mockResolvedValueOnce([point]).mockRejectedValueOnce(new Error("offline"));
  const { result } = renderHook(() => useFinderHistory("one", ["2026-09-05", "2026-09-07", "2026-09-05"], true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(get).toHaveBeenCalledTimes(2);
  expect(get.mock.calls.map(([body]) => body)).toEqual([
    { asset_id: "one", start_time: "2026-09-05 00:00:00", end_time: "2026-09-05 23:59:59" },
    { asset_id: "one", start_time: "2026-09-07 00:00:00", end_time: "2026-09-07 23:59:59" },
  ]);
  expect(result.current.points).toEqual([point]);
  expect(result.current.error).toContain("2026-09-07");
});
