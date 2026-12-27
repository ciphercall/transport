import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import VtsFinder from "@/services/VtsFinder";
import useFinderLocations from "./useFinderLocations";

afterEach(() => vi.restoreAllMocks());

it("cancels replaced selections and ignores late responses", async () => {
  let resolveFirst;
  const get = vi.spyOn(VtsFinder, "getLiveLocation")
    .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
    .mockResolvedValueOnce([{ vehicleId: "second" }]);
  const { result, rerender } = renderHook(({ ids }) => useFinderLocations(ids, true), { initialProps: { ids: ["first"] } });
  const firstSignal = get.mock.calls[0][1].signal;
  rerender({ ids: ["second"] });
  expect(firstSignal.aborted).toBe(true);
  await waitFor(() => expect(result.current.points).toEqual([{ vehicleId: "second" }]));
  await act(async () => resolveFirst([{ vehicleId: "first" }]));
  expect(result.current.points).toEqual([{ vehicleId: "second" }]);
  rerender({ ids: [] });
  expect(result.current.points).toEqual([]);
  expect(get).toHaveBeenCalledTimes(2);
});

it("supports retry after a location request fails", async () => {
  vi.spyOn(VtsFinder, "getLiveLocation")
    .mockRejectedValueOnce(new Error("Network"))
    .mockResolvedValueOnce([{ vehicleId: "first" }]);
  const { result } = renderHook(() => useFinderLocations(["first"], true));
  await waitFor(() => expect(result.current.error).toContain("retry"));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.points).toEqual([{ vehicleId: "first" }]));
  expect(result.current.error).toBe("");
});
