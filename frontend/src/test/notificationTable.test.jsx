import React from "react";
import { it, afterEach, vi, expect } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import PermissionService from "@/services/PermissionService";
import NotificationTable from "@/pages/permissions/NotificationTable";
import NotificationPermissions from "@/pages/roles/NotificationPermissions";
import { MemoryRouter } from "react-router-dom";
const permissions = [
  { permissionId: 42, permissionName: "fuel.low_stock.notify" },
];
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function mount() {
  const refresh = vi.fn();
  render(<NotificationTable permissions={permissions} refresh={refresh} />);
  fireEvent.click(screen.getByText("Notification permissions"));
  return refresh;
}
it.each([
  ["create", "Add notification", "Create"],
  ["update", "Edit", "Update"],
  ["delete", "Delete", "Confirm delete"],
])("handles %s", async (method, start, finish) => {
  const api = vi
    .spyOn(PermissionService.prototype, method)
    .mockResolvedValue({});
  const refresh = mount();
  fireEvent.click(screen.getByText(start));
  expect(api).not.toHaveBeenCalled();
  if (method !== "delete")
    fireEvent.change(screen.getByLabelText("Event key"), {
      target: { value: "fuel.empty" },
    });
  fireEvent.click(screen.getByText(finish));
  await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
  const args = api.mock.calls[0];
  if (method !== "create") expect(args[0]).toBe(42);
  if (method !== "delete")
    expect(args.at(-1).get("name")).toBe("fuel.empty.notify");
});
it("shows new modules in Roles", () => {
  const map = new PermissionService().groupByKey(permissions);
  render(
    <MemoryRouter>
      <NotificationPermissions selected={[42]} search="" map={map} />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole("checkbox", { name: "Fuel low stock" }),
  ).toBeChecked();
});
function options(input) {
  fireEvent.keyDown(input, { key: "ArrowDown" });
  return Array.from(
    screen.getByRole("listbox").querySelectorAll("[data-key]"),
    (el) => el.dataset.key,
  );
}
function choose(input, value) {
  fireEvent.change(input, { target: { value } });
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });
}
it("keeps uncreated types in the picker and includes non-notification modules", () => {
  render(
    <NotificationTable
      permissions={[
        ...permissions,
        { permissionId: 50, permissionName: "dispatch.read" },
      ]}
    />,
  );
  fireEvent.click(screen.getByText("Notification permissions"));
  const table = screen.getByRole("table");
  expect(table).toHaveTextContent("fuel.low_stock.notify");
  expect(table).not.toHaveTextContent("Trip approved");
  const modules = screen.getByLabelText("Filter by module");
  expect(options(modules)).toEqual(
    expect.arrayContaining(["dispatch", "employee"]),
  );
  fireEvent.keyDown(modules, { key: "Escape" });
  choose(
    screen.getByLabelText("Add missing notification"),
    "trip.approved.notify",
  );
  expect(screen.getByLabelText("Event key")).toHaveValue("trip.approved");
});
it("includes every sidebar section and page and filters API actions", () => {
  render(
    <NotificationTable
      permissions={[{ permissionId: 7, permissionName: "dispatch.assign" }]}
    />,
  );
  fireEvent.click(screen.getByText("Notification permissions"));
  const modules = screen.getByLabelText("Filter by module");
  const values = options(modules);
  expect(
    values.filter((o) => o.startsWith("section:")).length,
  ).toBeGreaterThanOrEqual(16);
  expect(
    values.filter((o) => o.startsWith("page:")).length,
  ).toBeGreaterThanOrEqual(69);
  fireEvent.change(modules, { target: { value: "dispatch" } });
  fireEvent.click(screen.getByText("dispatch"));
  expect(options(screen.getByLabelText("Add missing notification"))).toEqual([
    "dispatch.assign.notify",
  ]);
});
it("offers sidebar CRUD events directly and hides created ones", () => {
  render(
    <NotificationTable
      permissions={[{ permissionId: 10, permissionName: "fuel.delete.notify" }]}
    />,
  );
  fireEvent.click(screen.getByText("Notification permissions"));
  const picker = screen.getByLabelText("Add missing notification");
  const keys = options(picker);
  for (const module of ["trip", "accounts", "fuel"]) {
    for (const action of ["create", "update", "delete"]) {
      const name = module + "." + action + ".notify";
      expect(keys.includes(name)).toBe(name !== "fuel.delete.notify");
    }
  }
  expect(screen.getByRole("listbox")).toHaveTextContent("Trip → Create");
  fireEvent.change(picker, { target: { value: "trip create" } });
  fireEvent.click(screen.getByText("Trip → Create"));
  expect(screen.getByLabelText("Event key")).toHaveValue("trip.create");
});
it("shows all permission actions alongside business events", () => {
  mount();
  const keys = options(screen.getByLabelText("Add missing notification"));
  expect(keys).toContain("accounts.payment_overdue.notify");
  expect(keys).toContain("maintenance.repair_completed.notify");
  expect(keys).not.toContain("fuel.low_stock.notify");
  expect(keys).toContain("employee.read.notify");
  expect(keys).toContain("employee.print.notify");
  expect(keys).toContain("dashboard.create.notify");
  expect(new Set(keys).size).toBe(keys.length);
});
