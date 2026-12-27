import {
  fireEvent,
  render,
  screen,
  within,
  cleanup,
} from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import GlobalTable from "./GlobalTable";

afterEach(cleanup);
const columns = [
  { id: "name", header: "Name", accessor: (row) => row.name, hideable: false },
  { id: "amount", header: "Amount", accessor: (row) => row.amount },
];
const rows = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  name: `Bank ${i}`,
  amount: 12 - i,
}));
it("sorts numeric balances across all pages and resets pagination when filters change", () => {
  const { rerender } = render(
    <GlobalTable
      title="Accounts"
      rows={rows}
      columns={columns}
      resetKey="all"
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByText("Bank 11")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Amount" }));
  expect(
    within(screen.getAllByRole("row")[1]).getByText("Bank 11"),
  ).toBeVisible();
  expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  rerender(
    <GlobalTable
      title="Accounts"
      rows={rows.slice(0, 2)}
      columns={columns}
      resetKey="filtered"
    />,
  );
  expect(screen.getByText("1–2 of 2 records")).toBeVisible();
  expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
});
it("toggles optional columns without hiding mandatory columns", () => {
  render(<GlobalTable title="Accounts" rows={rows} columns={columns} />);
  fireEvent.click(screen.getByText("Columns"));
  fireEvent.click(screen.getByRole("checkbox", { name: "Amount" }));
  expect(
    screen.queryByRole("columnheader", { name: "Amount" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("columnheader", { name: "Name" }),
  ).toBeInTheDocument();
});
it("distinguishes loading, empty and error states without displaying stale rows", () => {
  const { rerender } = render(
    <GlobalTable title="Accounts" rows={rows} columns={columns} loading />,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Loading records");
  expect(screen.queryByText("Bank 0")).not.toBeInTheDocument();
  rerender(<GlobalTable title="Accounts" rows={[]} columns={columns} />);
  expect(screen.getByRole("status")).toHaveTextContent("No results found");
  rerender(
    <GlobalTable
      title="Accounts"
      rows={rows}
      columns={columns}
      error="Unable to load"
    />,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Unable to load");
  expect(screen.queryByText("Bank 0")).not.toBeInTheDocument();
});
