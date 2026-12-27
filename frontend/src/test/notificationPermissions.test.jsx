import React from "react";
import { it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NotificationPermissions, {
  filterModules,
} from "@/pages/roles/NotificationPermissions";

afterEach(cleanup);
const map = {
  Notifications: [
    { label: "Trip approved", value: "15" },
    { label: "Vehicle fitness expiring", value: 17 },
  ],
  trip: [{ label: "read", value: 3 }],
};
function mount(search, selected) {
  const onChange = vi.fn();
  render(
    <MemoryRouter>
      <NotificationPermissions
        map={map}
        search={search}
        selected={selected}
        onChange={onChange}
      />
    </MemoryRouter>,
  );
  return onChange;
}
it("selects available IDs once and preserves ordinary permissions", () => {
  const change = mount("", [3, 15]);
  expect(
    screen.getByRole("checkbox", { name: /Maintenance due/ }),
  ).toBeDisabled();
  expect(screen.getByRole("checkbox", { name: "Trip approved" })).toBeChecked();
  fireEvent.click(screen.getAllByText("Select all")[0]);
  expect(change).toHaveBeenCalledWith([3, 15, 17]);
});
it("clears only visible IDs and excludes notification duplicates from ordinary modules", () => {
  const change = mount("fitness", [3, 15, 17]);
  fireEvent.click(screen.getAllByText("Clear all")[0]);
  expect(change).toHaveBeenCalledWith([3, 15]);
  expect(filterModules(map, "")).toEqual([
    { header: "trip", actions: map.trip },
  ]);
  expect(filterModules(map, "delete")).toEqual([]);
});
it("keeps selections and counts when the whole panel is collapsed", () => {
  const change = mount("", [15]);
  const title = screen.getByText("Notification permissions");
  const panel = title.closest("details");
  fireEvent.click(title);
  expect(panel.open).toBe(false);
  expect(screen.getByText("1/10 selected")).toBeVisible();
  expect(screen.getByText("8 not created")).toBeVisible();
  fireEvent.click(title);
  expect(panel.open).toBe(true);
  expect(screen.getByRole("checkbox", { name: "Trip approved" })).toBeChecked();
  expect(change).not.toHaveBeenCalled();
});
