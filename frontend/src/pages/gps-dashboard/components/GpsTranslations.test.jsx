import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import en from "@/i18n/jsonFile/en/gpsDashboard.json";
import bn from "@/i18n/jsonFile/bn/gpsDashboard.json";
import RouteCalendar from "./RouteCalendar";
import FleetOverviewCards from "./FleetOverviewCards";
import VehicleTable from "./VehicleTable";

afterEach(cleanup);

it("updates calendar, API card labels and vehicle statuses when the language changes", async () => {
  const i18n = createInstance();
  await i18n.init({ lng: "en", fallbackLng: "en", resources: {
    en: { translation: { gpsDashboard: en } },
    bn: { translation: { gpsDashboard: bn } },
  } });
  render(<I18nextProvider i18n={i18n}>
    <RouteCalendar today="2026-09-10" dates={["2026-09-10"]} onChange={() => {}} />
    <FleetOverviewCards cards={[{ key: "totalVehicles", label: "Total vehicles", value: 1 }]} />
    <VehicleTable vehicles={[{ vehicleId: 1, vehicleNo: "Dhaka-123", vehicleStatus: "active", gps: { status: "moving" } }]} />
  </I18nextProvider>);
  expect(screen.getByText("Total Vehicles")).toBeTruthy();
  expect(screen.getByText("Moving")).toBeTruthy();
  await act(() => i18n.changeLanguage("bn"));
  expect(screen.getByText("মোট যানবাহন")).toBeTruthy();
  expect(screen.getByText("চলমান")).toBeTruthy();
  expect(screen.getByRole("button", { name: "আজ", exact: true })).toBeTruthy();
  expect(screen.getByText("1 দিন নির্বাচিত")).toBeTruthy();
  expect(screen.getByText("Dhaka-123")).toBeTruthy();
  await act(() => i18n.changeLanguage("en"));
  expect(screen.getByText("Moving")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Today", exact: true })).toBeTruthy();
});
