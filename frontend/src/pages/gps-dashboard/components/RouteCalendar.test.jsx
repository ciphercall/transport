import i18n from "@/i18n/i18n";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import RouteCalendar from "./RouteCalendar";

beforeEach(() => i18n.changeLanguage("en"));
afterEach(cleanup);
function Calendar({ today = "2026-09-09" }) {
  const [dates, setDates] = useState([today]);
  return <RouteCalendar today={today} dates={dates} onChange={setDates} />;
}

it("toggles multiple days, marks today, and blocks future dates", () => {
  render(<Calendar />);
  expect(screen.getByRole("button", { name: "2026-09-09" }).getAttribute("aria-current")).toBe("date");
  fireEvent.click(screen.getByRole("button", { name: "2026-09-08" }));
  expect(screen.getByText("2 days selected")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "2026-09-09" }));
  expect(screen.getByRole("button", { name: "2026-09-09" }).getAttribute("aria-pressed")).toBe("false");
  expect(screen.getByRole("button", { name: "2026-09-10" }).disabled).toBe(true);
  expect(screen.getByRole("button", { name: "Next month" }).disabled).toBe(true);
});

it("selects recent days across leap-month boundaries and returns to today", () => {
  render(<Calendar today="2024-03-01" />);
  fireEvent.click(screen.getByRole("button", { name: "Last 3 days" }));
  fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
  expect(screen.getByRole("button", { name: "2024-02-29" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "2024-02-28" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Today", exact: true }));
  expect(screen.getByRole("button", { name: "2024-03-01" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("1 day selected")).toBeTruthy();
});
