import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import TopCustomersPanel from "./TopCustomersPanel";

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key, values) => values ? `${key} ${JSON.stringify(values)}` : key }) }));
afterEach(cleanup);
const customers = Array.from({ length: 26 }, (_, index) => ({ customerId: index + 1, customerName: `Customer ${index + 1}`, totalTrips: 1, customerBill: 100, totalExpense: 40, balance: 60 }));

it("paginates customers with continuous row numbers and correct boundary buttons", () => {
  render(<TopCustomersPanel topCustomers={customers} />);
  expect(screen.getAllByRole("row")).toHaveLength(11);
  expect(screen.getByRole("button", { name: "pagination.previous" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "pagination.next" }));
  expect(screen.queryByText("Customer 1")).not.toBeInTheDocument();
  expect(within(screen.getAllByRole("row")[1]).getAllByRole("cell")[0]).toHaveTextContent("11");
  fireEvent.click(screen.getByRole("button", { name: "pagination.last" }));
  expect(screen.getAllByRole("row")).toHaveLength(7);
  expect(screen.getByText("Customer 26")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "pagination.next" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "pagination.first" }));
  expect(screen.getByText("Customer 1")).toBeInTheDocument();
});

it("resets to the first page on page-size and report changes", () => {
  const { rerender } = render(<TopCustomersPanel topCustomers={customers} />);
  fireEvent.click(screen.getByRole("button", { name: "pagination.next" }));
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "25" } });
  expect(screen.getAllByRole("row")).toHaveLength(26);
  expect(screen.getByText("Customer 1")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "pagination.next" }));
  rerender(<TopCustomersPanel topCustomers={customers.slice(0, 3)} />);
  expect(screen.getAllByRole("row")).toHaveLength(4);
  expect(screen.getByText("Customer 1")).toBeInTheDocument();
});

it("prints all customers without pagination controls", () => {
  render(<TopCustomersPanel topCustomers={customers} printMode />);
  expect(screen.getAllByRole("row")).toHaveLength(27);
  expect(screen.getByText("Customer 26")).toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
});
