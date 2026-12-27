import React from "react";
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MaintenanceCostLink from "./MaintenanceCostLink";
afterEach(cleanup);

it("links the clicked row's vehicle and applied date range to an automatic maintenance search", () => {
  render(
    <MemoryRouter>
      <MaintenanceCostLink
        row={{
          id: 80,
          tVehicleNo: "DM-TA-24-5709",
          operation: { expense: { mainIssueCost: 289945.83 } },
        }}
        filters={{
          start_date: "2026-12-01",
          end_date: "2026-12-14",
          vehicle_id: [80, 81],
        }}
      />
    </MemoryRouter>,
  );
  const link = screen.getByRole("link", { name: "289945.83" });
  const url = new URL(link.getAttribute("href"), "http://localhost");
  expect(url.pathname).toBe("/new-maintenance-report");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    vehicleId: "80",
    vehicleNo: "DM-TA-24-5709",
    autoSearch: "1",
    startDate: "2026-12-01",
    endDate: "2026-12-14",
  });
});

it("does not create a broken link without a vehicle ID", () => {
  render(
    <MemoryRouter>
      <MaintenanceCostLink
        row={{ operation: { expense: { mainIssueCost: 0 } } }}
        filters={{}}
      />
    </MemoryRouter>,
  );
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(screen.getByText("0")).toBeInTheDocument();
});
