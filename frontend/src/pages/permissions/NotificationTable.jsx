import Select from "react-select";
import { menuItems } from "@/constant/data";
import permissionCatalog from "@/constant/permissions";
import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import {
  BellIcon,
  ChevronDownIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import {
  notificationPermission,
  notificationPermissions,
} from "@/constant/notificationPermissions";
import PermissionService from "@/services/PermissionService";
import "../roles/notificationPermissions.css";
import "./notificationTable.css";

// Suggested event keys for the permission picker only. Delivery requires a matching backend event.
const changes = ["create", "update", "delete"];
const moduleEvents = {
  trip: [
    ...changes,
    "assigned",
    "started",
    "completed",
    "cancelled",
    "rejected",
    "delayed",
  ],
  fuel: [
    ...changes,
    "issued",
    "low_stock",
    "issue_rejected",
    "consumption_anomaly",
  ],
  accounts: [
    ...changes,
    "payment_received",
    "payment_due",
    "payment_overdue",
    "bank_transfer_failed",
    "journal_approval_requested",
  ],
  partner_info: [
    "partner_created",
    "partner_suspended",
    "credit_limit_exceeded",
  ],
  trip_transactions: [
    "supplier_bill_submitted",
    "customer_bill_due",
    "expense_submitted",
    "expense_approved",
    "expense_rejected",
    "settlement_completed",
  ],
  maintenance: [
    "request_submitted",
    "request_approved",
    "request_rejected",
    "service_overdue",
    "repair_completed",
  ],
  kmpl: ["below_target", "abnormal_reading"],
  vehicle: [
    ...changes,
    "assigned",
    "breakdown",
    "fitness_expired",
    "insurance_expired",
    "document_expiring",
  ],
  vehicle_inventory: [
    "low_stock",
    "out_of_stock",
    "item_issued",
    "request_submitted",
    "request_approved",
    "request_rejected",
  ],
  product_inventory: [
    "low_stock",
    "out_of_stock",
    "stock_received",
    "stock_adjusted",
  ],
  product_settings: ["product_price_changed", "product_deactivated"],
  accounts_settings: ["ledger_changed", "account_disabled"],
  settings: ["company_settings_changed", "sector_changed"],
  user_admin: [
    "role_changed",
    "permission_changed",
    "account_locked",
    "account_disabled",
  ],
  reports: ["scheduled_report_ready", "report_generation_failed"],
  dashboard: ["gps_signal_lost", "vehicle_offline"],
};

export default function NotificationTable({ permissions, loading, refresh }) {
  const [search, query] = useState("");
  const [group, filter] = useState("");
  const [page, go] = useState(0);
  const [draft, edit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, report] = useState("");
  const saved = permissions.flatMap((row) => {
    const item = notificationPermission(row.permissionName);
    return item
      ? [{ ...item, id: row.permissionId, description: row.description ?? "" }]
      : [];
  });
  const savedKeys = new Set(saved.map((p) => p.name));
  const templates = new Map(notificationPermissions.map((p) => [p.name, p]));
  const modules = new Map();
  const slug = (text) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
  function register(value) {
    if (typeof value !== "string") return;
    const prefix = value.split(".")[0].trim();
    const key = /^[a-z][a-z0-9_-]*$/i.test(prefix)
      ? prefix.toLowerCase()
      : slug(prefix);
    if (!key) return;
    if (!modules.has(key))
      modules.set(
        key,
        prefix.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " "),
      );
    if (value.includes(".") && !/\.notify$/i.test(value)) {
      const candidate = notificationPermission(value + ".notify");
      if (candidate && !templates.has(candidate.name))
        templates.set(candidate.name, candidate);
    }
  }
  for (const [name, actions] of Object.entries(permissionCatalog)) {
    register(name);
    Object.values(actions).forEach(register);
  }
  permissions.forEach((row) => register(row.permissionName));
  notificationPermissions.forEach((p) => register(p.name));
  const sidebar = menuItems
    .filter((menu) => menu.child?.length)
    .map((menu) => {
      const key = menu.title === "Trips" ? "trip" : slug(menu.title);
      const pages = menu.child.map((page) => {
        const prefix =
          page.permission?.split(".")[0]?.toLowerCase() || slug(page.childlink);
        return {
          title: page.childtitle,
          value: "page:" + page.childlink,
          key: prefix,
          keys: [prefix, page.childlink, slug(page.childtitle)],
        };
      });
      return {
        title: menu.title,
        value: "section:" + key,
        key,
        pages,
        keys: [key, slug(menu.title), ...pages.flatMap((page) => page.keys)],
      };
    });
  const pages = sidebar.flatMap((section) => section.pages);
  for (const section of sidebar) {
    for (const page of section.pages) {
      const shared =
        pages.some((other) => other !== page && other.key === page.key) ||
        sidebar.some((parent) => parent.key === page.key);
      const prefix = shared ? page.keys[1] : page.key;
      for (const event of changes) {
        const name = prefix + "." + event + ".notify";
        templates.set(name, {
          name,
          label: page.title + " → " + event[0].toUpperCase() + event.slice(1),
          section: section.title,
          custom: true,
        });
      }
    }
    const events = new Set([...changes, ...(moduleEvents[section.key] ?? [])]);
    for (const event of events) {
      const name = section.key + "." + event + ".notify";
      const title = section.title === "Trips" ? "Trip" : section.title;
      const action = event
        .replaceAll("_", " ")
        .replace(/^./, (c) => c.toUpperCase());
      templates.set(name, {
        name,
        label: title + " → " + action,
        section: section.title,
        custom: true,
      });
    }
  }
  const scope = sidebar
    .flatMap((section) => [section, ...section.pages])
    .find((item) => item.value === group);
  const matchesGroup = (p) =>
    !group ||
    (scope?.keys ?? [group]).some((key) => p.name.startsWith(key + "."));
  const available = [...templates.values()].filter(
    (p) => !savedKeys.has(p.name) && matchesGroup(p),
  );
  const suggestions = available
    .filter((p) => p.custom && !p.section)
    .sort((a, b) => a.label.localeCompare(b.label));
  const filtered = saved.filter(
    (p) =>
      matchesGroup(p) &&
      (p.name + " " + p.label)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const last = Math.max(0, Math.ceil(filtered.length / 10) - 1);
  const current = Math.min(last, page);
  function open(item = {}, remove = false) {
    report("");
    edit({
      ...item,
      remove,
      key:
        item.name?.slice(0, -7) ?? (group ? (scope?.key ?? group) + "." : ""),
    });
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const name =
      draft.key
        .trim()
        .toLowerCase()
        .replace(/\.notify$/, "") + ".notify";
    if (!draft.remove) {
      if (!notificationPermission(name))
        return report("Enter an event key such as fuel.low_stock.");
      if (saved.some((p) => p.name === name && p.id !== draft.id))
        return report("This permission already exists.");
    }
    setBusy(true);
    try {
      const api = new PermissionService();
      if (draft.remove) await api.delete(draft.id);
      else {
        const data = new FormData();
        data.append("name", name);
        data.append("description", draft.description ?? "");
        if (draft.id != null) await api.update(draft.id, data);
        else await api.create(data);
      }
      if (!draft.remove) {
        query("");
        if (!matchesGroup({ name })) filter("");
        go(0);
      }
      edit(null);
      await refresh();
    } catch (err) {
      report(
        err.response?.data?.message ||
          "Could not save changes. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  const eventOption = (item) => ({
    value: item.name,
    label: item.custom && !item.section ? item.name.slice(0, -7) : item.label,
    item,
  });
  const events = [
    {
      label: "Notification events",
      options: available.filter((item) => !item.custom).map(eventOption),
    },
    ...sidebar.map((section) => ({
      label: section.title,
      options: available
        .filter((item) => item.section === section.title)
        .map(eventOption),
    })),
    {
      label: "Permission actions · verify server event",
      options: suggestions.map(eventOption),
    },
  ].filter((g) => g.options.length);
  const moduleOption = ({ title, value }) => ({ label: title, value });
  const moduleGroups = [
    { label: "Sidebar modules", options: sidebar.map(moduleOption) },
    ...sidebar.map((section) => ({
      label: section.title,
      options: section.pages.map(moduleOption),
    })),
    {
      label: "Permission modules",
      options: [...modules]
        .sort((a, b) => a[1].localeCompare(b[1]))
        .map(([value, label]) => ({ label, value })),
    },
  ];
  const selectProps = {
    isSearchable: true,
    unstyled: true,
    classNamePrefix: "nt-select",
    menuPlacement: "auto",
    menuPortalTarget: document.body,
    styles: { menuPortal: (base) => ({ ...base, zIndex: 9999 }) },
    formatOptionLabel: (option) => (
      <span data-key={option.value}>{option.label}</span>
    ),
    filterOption: ({ label, value, data }, input) => {
      const text = [label, value, data.item?.section].join(" ").toLowerCase();
      return input
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((word) => text.includes(word));
    },
  };
  return (
    <details className="np-panel nt-panel">
      <summary>
        <span className="np-symbol">
          <BellIcon />
        </span>
        <strong>Notification permissions</strong>
        <span className="np-stats">
          <span>{saved.length} created</span>
        </span>
        <ChevronDownIcon className="np-chevron" />
      </summary>
      <div className="np-body">
        <div className="nt-tools">
          <Select
            {...selectProps}
            className="nt-picker"
            aria-label="Add missing notification"
            placeholder={
              loading
                ? "Loading…"
                : available.length
                  ? "Search notifications to add (" + available.length + ")"
                  : "No pending types — use Add notification"
            }
            value={null}
            options={events}
            isDisabled={loading || !available.length}
            onChange={(option) => {
              if (option) open(option.item);
            }}
          />
          <Select
            {...selectProps}
            className="nt-modules"
            aria-label="Filter by module"
            placeholder="All modules"
            options={moduleGroups}
            isClearable
            value={
              moduleGroups
                .flatMap((g) => g.options)
                .find((o) => o.value === group) ?? null
            }
            onChange={(option) => {
              filter(option?.value ?? "");
              go(0);
            }}
          />
          <button
            type="button"
            className="nt-add"
            disabled={loading}
            onClick={() => open()}
          >
            <PlusIcon />
            Add notification
          </button>
        </div>
        <div className="nt-tools">
          <strong>Created notifications ({filtered.length})</strong>
          <input
            type="search"
            placeholder="Search created notifications…"
            aria-label="Search notification permissions"
            value={search}
            onChange={(e) => {
              query(e.target.value);
              go(0);
            }}
          />
        </div>
        <div className="nt-scroll">
          <table aria-label="Notification permissions">
            <thead>
              <tr>
                <th>Module</th>
                <th>Notification type</th>
                <th>Permission key</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                filtered.slice(current * 10, current * 10 + 10).map((item) => (
                  <tr key={item.id ?? item.name}>
                    <td className="capitalize">{item.name.split(".")[0]}</td>
                    <td>{item.label}</td>
                    <td>
                      <code>{item.name}</code>
                    </td>
                    <td>
                      <span className="nt-ready">Created</span>
                    </td>
                    <td>
                      <button type="button" onClick={() => open(item)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="nt-delete"
                        onClick={() => open(item, true)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              {(loading || !filtered.length) && (
                <tr>
                  <td colSpan={5}>
                    {loading ? "Loading…" : "No created notifications found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="nt-footer">
          {filtered.length} types
          {last > 0 && (
            <>
              <button disabled={!current} onClick={() => go(current - 1)}>
                Previous
              </button>
              {current + 1} / {last + 1}
              <button
                disabled={current === last}
                onClick={() => go(current + 1)}
              >
                Next
              </button>
            </>
          )}
        </div>
      </div>
      {draft && (
        <Dialog
          open
          onClose={() => {
            if (!busy) edit(null);
          }}
          className="bg-black/50 fixed inset-0 z-[99999] grid place-items-center overflow-auto p-4"
        >
          <Dialog.Panel className="np-panel nt-panel nt-dialog">
            <Dialog.Title className="!text-lg !font-semibold">
              {draft.remove ? "Delete" : draft.id != null ? "Edit" : "Add"}{" "}
              notification permission
            </Dialog.Title>
            <form onSubmit={submit}>
              {draft.remove ? (
                <p>
                  Delete <strong>{draft.name}</strong>? This may affect roles
                  using this permission.
                </p>
              ) : (
                <>
                  <label>
                    Event key
                    <div className="nt-key">
                      <input
                        required
                        aria-label="Event key"
                        placeholder="fuel.low_stock"
                        value={draft.key}
                        onChange={(e) =>
                          edit({ ...draft, key: e.target.value })
                        }
                      />
                      <code>.notify</code>
                    </div>
                  </label>
                  <small>
                    Use the event key configured on the server. Changing it may
                    affect delivery.
                  </small>
                </>
              )}
              {error && (
                <p role="alert" className="text-red-500">
                  {error}
                </p>
              )}
              <div className="nt-footer">
                <button
                  type="button"
                  aria-disabled={busy}
                  onClick={() => !busy && edit(null)}
                >
                  Cancel
                </button>
                <button
                  className={draft.remove ? "nt-delete" : "nt-add"}
                  type="submit"
                  disabled={busy}
                >
                  {busy
                    ? "Saving…"
                    : draft.remove
                      ? "Confirm delete"
                      : draft.id != null
                        ? "Update"
                        : "Create"}
                </button>
              </div>
            </form>
          </Dialog.Panel>
        </Dialog>
      )}
    </details>
  );
}
