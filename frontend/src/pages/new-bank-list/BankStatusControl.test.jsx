import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import BankStatusControl from "./BankStatusControl";
import { labels } from "./labels";
const row = { id: 1, bankName: "Bank", accountNo: "001", status: "active" };
afterEach(cleanup);
it("shows a read-only badge without approval permission", () => {
  render(
    <BankStatusControl
      row={row}
      canChange={false}
      l={labels.en.statusControl}
      onSelect={vi.fn()}
    />,
  );
  expect(screen.getByText("Active")).toBeVisible();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
it("marks and disables the current status and opens the menu outside table overflow", async () => {
  const onSelect = vi.fn();
  const { container } = render(
    <BankStatusControl
      row={row}
      canChange
      l={labels.en.statusControl}
      onSelect={onSelect}
    />,
  );
  fireEvent.click(screen.getByRole("button"));
  const current = await screen.findByRole("menuitem", {
    name: /Active Current status/,
  });
  expect(current).toHaveAttribute("aria-disabled", "true");
  expect(container.contains(screen.getByRole("menu"))).toBe(false);
  fireEvent.click(current);
  expect(onSelect).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("menuitem", { name: "Inactive" }));
  expect(onSelect).toHaveBeenCalledWith(row, "inactive");
});
