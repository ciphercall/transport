import { describe, expect, it } from "vitest";
import { filterHistory, routeDays } from "./tracking";

const point = (recordedAt) => ({ latitude: 23.8, longitude: 90.4, recordedAt });

describe("route date ranges", () => {
  it("includes both selected days and excludes points outside the range", () => {
    const points = [point("2026-09-07T23:59:59Z"), point("2026-09-08T00:00:00Z"), point("2026-09-09T23:59:59Z"), point("2026-09-10T00:00:00Z")];
    expect(filterHistory(points, "2026-09-08T00:00:00", "2026-09-09T23:59:59")).toEqual(points.slice(1, 3));
    expect(filterHistory(points, "2026-09-10T00:00:00", "2026-09-09T23:59:59")).toEqual([]);
  });

  it("splits UTC days, retains connecting lines, and labels relative dates", () => {
    const points = [point("2026-09-07T23:59:00Z"), point("2026-09-08T00:01:00Z"), point("2026-09-09T00:01:00Z")];
    const days = routeDays([...points].reverse(), new Date("2026-09-09T01:00:00Z"));
    expect(days.map((day) => day.label)).toEqual(["2026-09-07", "Yesterday", "Today"]);
    expect(days[1].points).toEqual(points.slice(0, 2));
    expect(days[1].divider).toEqual(points[1]);
    expect(days[2].points).toEqual(points.slice(1));
    expect(routeDays([point("invalid")])).toEqual([]);
  });
});

it("does not draw a route across unselected days", () => {
  const days = routeDays([point("2026-09-05T12:00:00Z"), point("2026-09-07T12:00:00Z")]);
  expect(days[1].points).toHaveLength(1);
});
