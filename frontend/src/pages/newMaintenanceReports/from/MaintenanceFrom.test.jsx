import React from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import MaintenanceFrom from "./MaintenanceFrom";

const mocks = vi.hoisted(() => ({
  getAll: vi.fn(),
  fetchData: vi.fn(),
  error: vi.fn(),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key, options) => options?.defaultValue || key }),
}));
vi.mock("react-toastify", () => ({ toast: { error: mocks.error } }));
vi.mock("@/services/new-maintenance-service.js", () => ({
  default: class {
    getAll = mocks.getAll;
  },
}));
vi.mock("@/context/GlobalDataContext.jsx", () => ({
  useGlobalData: () => ({
    vehiclesData: [{ value: 80, label: "DM-TA-24-5709" }],
    fetchData: mocks.fetchData,
  }),
}));
vi.mock("@/pages/reports/ReportCard.jsx", () => ({
  default: ({ children }) => <div>{children}</div>,
}));
vi.mock("../VehicleIssueSummaryReport.jsx", () => ({
  default: () => <div>Report</div>,
}));
vi.mock("@/components/ui/FromField.jsx", () => ({
  LabelField: ({ children, htmlFor }) => (
    <label htmlFor={htmlFor}>{children}</label>
  ),
  SelectField: ({ options, ...props }) => (
    <select {...props}>
      <option value="" />
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.getAll.mockResolvedValue({});
});
afterEach(cleanup);

it("sends the selected date range with the vehicle and resets all filters", async () => {
  render(
    <MemoryRouter>
      <MaintenanceFrom />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Vehicle No"), {
    target: { value: "DM-TA-24-5709" },
  });
  fireEvent.change(screen.getByLabelText("Start Date"), {
    target: { value: "2026-12-01" },
  });
  fireEvent.change(screen.getByLabelText("End Date"), {
    target: { value: "2026-12-14" },
  });
  expect(screen.getByLabelText("Vehicle ID")).toHaveValue(80);
  fireEvent.click(screen.getByText("search"));
  await waitFor(() =>
    expect(mocks.getAll).toHaveBeenCalledWith({
      vehicleId: 80,
      vehicleNo: "DM-TA-24-5709",
      startDate: "2026-12-01",
      endDate: "2026-12-14",
    }),
  );
  await waitFor(() => expect(screen.getByText("reset")).toBeEnabled());
  fireEvent.click(screen.getByText("reset"));
  expect(screen.getByLabelText("Start Date")).toHaveValue("");
  expect(screen.getByLabelText("End Date")).toHaveValue("");
  expect(screen.getByLabelText("Vehicle ID")).toHaveValue(null);
});

it("rejects a reversed date range without calling the service", () => {
  render(
    <MemoryRouter>
      <MaintenanceFrom />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Start Date"), {
    target: { value: "2026-12-14" },
  });
  fireEvent.change(screen.getByLabelText("End Date"), {
    target: { value: "2026-12-01" },
  });
  fireEvent.submit(screen.getByText("search").closest("form"));
  expect(mocks.getAll).not.toHaveBeenCalled();
  expect(mocks.error).toHaveBeenCalledWith(
    "End Date must be on or after Start Date.",
  );
});

it("prefills the linked vehicle and dates, searches automatically and prepares the report", async () => {
  mocks.getAll.mockResolvedValue({ vehicle: { vehicleId: 80 } });
  render(
    <MemoryRouter
      initialEntries={[
        "/new-maintenance-report?vehicleId=80&vehicleNo=DM-TA-24-5709&startDate=2026-12-01&endDate=2026-12-14&autoSearch=1",
      ]}
    >
      <MaintenanceFrom />
    </MemoryRouter>,
  );
  await waitFor(() =>
    expect(mocks.getAll).toHaveBeenCalledWith({
      vehicleId: "80",
      vehicleNo: "DM-TA-24-5709",
      startDate: "2026-12-01",
      endDate: "2026-12-14",
    }),
  );
  expect(await screen.findByText("Report")).toBeInTheDocument();
  expect(screen.getByLabelText("Vehicle No")).toHaveValue("DM-TA-24-5709");
  expect(screen.getByLabelText("Vehicle ID")).toHaveValue(80);
  expect(screen.getByLabelText("Start Date")).toHaveValue("2026-12-01");
  expect(screen.getByLabelText("End Date")).toHaveValue("2026-12-14");
  expect(mocks.getAll).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText("reset"));
  expect(screen.queryByText("Report")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Vehicle No")).toHaveValue("");
  expect(mocks.getAll).toHaveBeenCalledTimes(1);
});
