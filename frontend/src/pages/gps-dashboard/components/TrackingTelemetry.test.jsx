import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import TrackingTelemetry from "./TrackingTelemetry";
vi.mock("../useGpsTranslation", () => ({ default: () => (label) => label }));
afterEach(cleanup);
it("shows stationary telemetry including zero speed and API fuel", () => {
  render(<TrackingTelemetry point={{ moving: false, speed: 0, fuelLevel: 91.24 }} />);
  expect(screen.getByText("Stopped")).toBeInTheDocument();
  expect(screen.getByText("0 km/h")).toBeInTheDocument();
  expect(screen.getByText("91.24")).toBeInTheDocument();
});
it("shows movement and zero fuel without treating them as missing", () => {
  render(<TrackingTelemetry point={{ moving: true, speed: 30, fuelLevel: 0 }} />);
  expect(screen.getByText("Moving")).toBeInTheDocument();
  expect(screen.getByText("0")).toBeInTheDocument();
});
it("does not infer stopped or zero readings from missing telemetry", () => {
  render(<TrackingTelemetry point={{}} />);
  expect(screen.getAllByText("Not available")).toHaveLength(3);
});
