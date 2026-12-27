import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import TripCodeList from "./TripCodeList";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key, values) => values ? `${key} ${JSON.stringify(values)}` : key }),
}));
afterEach(cleanup);

it("keeps 1000 trip codes bounded and allows paging and collapsing", () => {
  render(<TripCodeList codes={Array.from({ length: 1000 }, (_, i) => `TP-${i + 1}`)} />);
  expect(screen.getAllByText(/^TP-/)).toHaveLength(5);
  fireEvent.click(screen.getByRole("button", { name: /tripCodes.showMore/ }));
  expect(screen.getAllByText(/^TP-/)).toHaveLength(20);
  expect(screen.getByRole("button", { name: "pagination.previous" })).toBeDisabled();
  for (let i = 0; i < 49; i++) fireEvent.click(screen.getByRole("button", { name: "pagination.next" }));
  expect(screen.getByText("TP-1000")).toBeInTheDocument();
  expect(screen.getAllByText(/^TP-/)).toHaveLength(20);
  expect(screen.getByRole("button", { name: "pagination.next" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "tripCodes.showLess" }));
  expect(screen.getAllByText(/^TP-/)).toHaveLength(5);
  expect(screen.getByText("TP-1")).toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

it("shows short lists without extra controls", () => {
  render(<TripCodeList codes={["TP-1", "TP-2"]} />);
  expect(screen.getAllByText(/^TP-/)).toHaveLength(2);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("automatically closes the previous row when another row opens", async () => {
  const { default: VTable } = await import("./VTable");
  render(<VTable data={["A", "B"].map((vehicle) => ({
    vehicle,
    cost: 100,
    tripCode: Array.from({ length: 30 }, (_, i) => `${vehicle}-${i + 1}`).join("|"),
  }))} />);
  fireEvent.click(screen.getAllByRole("button", { name: /tripCodes.showMore/ })[0]);
  fireEvent.click(screen.getByRole("button", { name: "pagination.next" }));
  expect(screen.getByText("A-30")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /tripCodes.showMore/ }));
  expect(screen.queryByText("A-30")).not.toBeInTheDocument();
  expect(screen.queryByText("A-6")).not.toBeInTheDocument();
  expect(screen.getByText("B-20")).toBeInTheDocument();
  expect(screen.getAllByRole("button", { expanded: true })).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: /tripCodes.showMore/ }));
  expect(screen.getByText("A-6")).toBeInTheDocument();
  expect(screen.queryByText("B-6")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "pagination.previous" })).toBeDisabled();
});
