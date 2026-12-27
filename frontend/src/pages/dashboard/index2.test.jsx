import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Dashboard from "./index2";
import Service from "@/services/TransportReportService";

vi.mock("@/services/TransportReportService", () => ({
  default: { TransportDashboardReport: vi.fn() },
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
vi.mock("react-to-print", () => ({ useReactToPrint: () => vi.fn() }));
vi.mock("@/components/ui/FromField.jsx", () => ({ SelectField: () => null }));
vi.mock("@/components/common/SpinnerSquare.jsx", () => ({
  default: () => null,
}));
vi.mock("@/components/ui/ReloadButton.jsx", () => ({
  default: ({ onClick }) => <button onClick={onClick}>Refresh</button>,
}));
vi.mock("./panels/TripsPanel.jsx", () => ({
  default: ({ tripCards }) => (
    <div>
      {tripCards.map((card) => (
        <span key={card.key}>{card.value}</span>
      ))}
    </div>
  ),
}));
vi.mock("./panels/MaintenancePanel.jsx", () => ({ default: () => null }));
vi.mock("./panels/FuelsPanel.jsx", () => ({ default: () => null }));
vi.mock("./panels/InventoryPanel.jsx", () => ({ default: () => null }));
vi.mock("./panels/TopCustomersPanel.jsx", () => ({ default: () => null }));
vi.mock("./cards/VehicleTripFinancialCard.jsx", () => ({
  default: () => null,
}));
vi.mock("./cards/InventoryStockCard.jsx", () => ({ default: () => null }));
vi.mock("./DashboardPrint.jsx", async () => {
  const { forwardRef } = await import("react");
  return {
    default: forwardRef(function PrintStub(_, ref) {
      return <div ref={ref} />;
    }),
  };
});

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

it("keeps the latest report when an earlier request finishes later", async () => {
  let resolveFirst;
  Service.TransportDashboardReport.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveFirst = resolve;
      }),
  ).mockResolvedValueOnce({
    trips: { cards: [{ key: "totalTrips", value: "Latest report" }] },
  });
  render(<Dashboard />);
  fireEvent.click(screen.getByText("Refresh"));
  await screen.findByText("Latest report");
  await act(async () =>
    resolveFirst({
      trips: { cards: [{ key: "totalTrips", value: "Old report" }] },
    }),
  );
  expect(screen.queryByText("Old report")).not.toBeInTheDocument();
  expect(screen.getByText("Latest report")).toBeInTheDocument();
});

it("keeps the loaded report visible and explains a failed refresh", async () => {
  Service.TransportDashboardReport.mockResolvedValueOnce({
    trips: { cards: [{ key: "totalTrips", value: "Loaded report" }] },
  }).mockRejectedValueOnce(new Error("Unavailable"));
  render(<Dashboard />);
  await screen.findByText("Loaded report");
  fireEvent.click(screen.getByText("Refresh"));
  await waitFor(() =>
    expect(screen.getByRole("alert")).toHaveTextContent("loadError"),
  );
  expect(screen.getByRole("alert")).toHaveTextContent("showingPrevious");
  expect(screen.getByText("Loaded report")).toBeInTheDocument();
});
