import "./notificationPermissions.css";
import React from "react";
import { Link } from "react-router-dom";
import {
  BellIcon,
  ChevronDownIcon,
  LockClosedIcon,
  ArrowTopRightOnSquareIcon,
  TruckIcon,
  WrenchScrewdriverIcon,
  ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/outline";
import {
  notificationPermission,
  notificationPermissions,
} from "@/constant/notificationPermissions";

const groups = [
  ["trip", "Trip", ClipboardDocumentCheckIcon],
  ["vehicle", "Vehicle", TruckIcon],
  ["maintenance", "Maintenance", WrenchScrewdriverIcon],
];

export function filterModules(map, search) {
  const query = search.trim().toLowerCase();
  return Object.entries(map ?? {})
    .map(([header, items]) => ({
      header,
      actions: items.filter(
        (action) =>
          !(
            header === "Notifications" &&
            (notificationPermission(action.label) ||
              notificationPermissions.some((p) => p.label === action.label))
          ) &&
          [header, action.label, header + "." + action.label].some((value) =>
            String(value).toLowerCase().includes(query),
          ),
      ),
    }))
    .filter((item) => item.actions.length);
}

export default function NotificationPermissions({
  map,
  selected,
  onChange,
  search,
}) {
  const query = search.trim().toLowerCase();
  const custom = (map?.Notifications ?? [])
    .map((action) => notificationPermission(action.label))
    .filter((p) => p?.custom);
  const modules = [...groups];
  for (const item of custom) {
    const prefix = item.name.split(".")[0];
    if (!modules.some(([key]) => key === prefix))
      modules.push([
        prefix,
        prefix.charAt(0).toUpperCase() + prefix.slice(1),
        BellIcon,
      ]);
  }
  const entries = [...notificationPermissions, ...custom].map((p) => {
    const id = Number(
      map?.Notifications?.find(
        (action) => action.label === (p.custom ? p.name : p.label),
      )?.value,
    );
    return { ...p, id: Number.isSafeInteger(id) && id > 0 ? id : null };
  });
  const visible = entries.filter((p) =>
    ("notifications " + p.name + " " + p.label).toLowerCase().includes(query),
  );
  if (!visible.length) return null;
  function toggle(items, enable) {
    const ids = items.map((p) => p.id).filter(Boolean);
    onChange(
      enable
        ? [...new Set([...selected, ...ids])]
        : selected.filter((id) => !ids.includes(id)),
    );
  }
  function bulk(items) {
    const available = items.filter((p) => p.id);
    const all = available.every((p) => selected.includes(p.id));
    return available.length > 0 ? (
      <button
        type="button"
        className="np-action"
        onClick={() => toggle(available, !all)}
      >
        {all ? "Clear all" : "Select all"}
      </button>
    ) : null;
  }
  const count = (items) =>
    items.filter((p) => p.id && selected.includes(p.id)).length;
  const missing = entries.filter((p) => !p.id).length;
  return (
    <details className="np-panel" open key={query ? "search" : "all"}>
      <summary>
        <span className="np-symbol">
          <BellIcon />
        </span>
        <strong>Notification permissions</strong>
        <span className="np-stats">
          <span>
            {count(entries)}/{entries.length} selected
          </span>
          {missing > 0 && (
            <span className="np-missing">
              {map ? missing + " not created" : "Unavailable"}
            </span>
          )}
        </span>
        <ChevronDownIcon className="np-chevron" />
      </summary>
      <div className="np-body">
        <div className="np-tools">
          <span>
            {query
              ? "Matching permissions"
              : "Choose which notifications this role can receive."}
          </span>
          {bulk(visible)}
        </div>
        <div className="np-grid">
          {modules.map(([prefix, title, Icon]) => {
            const items = visible.filter((p) =>
              p.name.startsWith(prefix + "."),
            );
            if (!items.length) return null;
            return (
              <details
                key={prefix}
                open
                className="np-card"
                data-group={prefix}
              >
                <summary>
                  <span className="np-symbol">
                    <Icon />
                  </span>
                  <strong>{title}</strong>
                  <span className="np-total">
                    {count(items)}/{items.length}
                  </span>
                  <ChevronDownIcon className="np-chevron" />
                </summary>
                <div className="np-options">
                  {items.map((p) => (
                    <label key={p.name}>
                      <input
                        type="checkbox"
                        disabled={!p.id}
                        checked={!!p.id && selected.includes(p.id)}
                        onChange={(e) => toggle([p], e.target.checked)}
                      />
                      {p.label}
                      {!p.id && (
                        <span
                          className="np-lock"
                          title={map ? "Not created" : "Unavailable"}
                        >
                          <LockClosedIcon />
                          <span className="sr-only">
                            {map ? "Not created" : "Unavailable"}
                          </span>
                        </span>
                      )}
                    </label>
                  ))}
                  {items.filter((p) => p.id).length > 1 && bulk(items)}
                </div>
              </details>
            );
          })}
        </div>
        {map && visible.some((p) => !p.id) && (
          <div className="np-note">
            <LockClosedIcon />
            <span>
              Create locked permissions first, then reload after saving your
              changes.
            </span>
            <Link to="/permissions" target="_blank" rel="noopener">
              Open Permissions <ArrowTopRightOnSquareIcon />
            </Link>
          </div>
        )}
      </div>
    </details>
  );
}
