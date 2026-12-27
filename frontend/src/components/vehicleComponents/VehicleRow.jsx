import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  EllipsisVerticalIcon,
  PencilSquareIcon,
  TrashIcon,
  CheckIcon,
} from "@heroicons/react/24/solid";

const STATUS_OPTIONS = ["active", "underMaintenance", "pending", "inactive"];

export default function VehicleRow({
  vehicle,
  zebra,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <tr
      className={`${
        zebra ? "bg-slate-50/60 dark:bg-slate-800/50" : ""
      } hover:bg-slate-50 dark:hover:bg-slate-800/70`}
    >
      {/* actions (3-dot) */}
      <Td className="relative px-2">
        <RowActions
          currentStatus={vehicle.status}
          onEdit={() => onEdit(vehicle)}
          onDelete={() => onDelete(vehicle.id)}
          onStatus={(s) => onStatusChange?.(vehicle.id, s, vehicle.status)}
        />
      </Td>

      {/* status badge */}
      <Td className="text-center">
        <StatusBadge status={vehicle.status} saving={vehicle.__savingStatus} />
      </Td>

      <Td className="text-center">{vehicle.vehicleNo}</Td>
      <Td className="text-center">{vehicle.vehicleType}</Td>
      <Td className="text-center">{vehicle.brand}</Td>
      <Td className="text-center">{vehicle.model}</Td>
      <Td className="text-center">{vehicle.engineNo}</Td>
      <Td className="text-center">{vehicle.chassisNo}</Td>
      <Td className="text-center">{vehicle.registrationNo}</Td>
      <Td className="text-center">{vehicle.registrationDate || "-"}</Td>
      <Td className="text-center">{vehicle.purchaseDate || "-"}</Td>
      <Td className="text-center">{vehicle.capacityKg}</Td>
      <Td className="text-center">{vehicle.boxQty}</Td>
      <Td className="text-center">{vehicle.fuelType}</Td>
      <Td className="text-center">{vehicle.currentMeterReading}</Td>
      <Td className="max-w-[220px] truncate" title={vehicle.remarks || ""}>
        {vehicle.remarks || "-"}
      </Td>
    </tr>
  );
}

function Td({ children, className = "", align }) {
  return (
    <td
      className={`border-b border-l border-slate-200 px-3 py-2 first:border-l-0 dark:border-slate-700 ${
        align === "right" ? "text-right" : ""
      } ${className}`}
    >
      {children}
    </td>
  );
}

function StatusBadge({ status, saving }) {
  const map = {
    active:
      "bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-800",
    underMaintenance:
      "bg-amber-100 text-amber-700 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-800",
    pending:
      "bg-sky-100 text-sky-700 ring-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:ring-sky-800",
    inactive:
      "bg-slate-200 text-slate-700 ring-slate-300 dark:bg-slate-800/50 dark:text-slate-300 dark:ring-slate-700",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${
        map[status] || map.inactive
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          saving ? "bg-current/60 animate-pulse" : "bg-current"
        }`}
      />
      {status}
    </span>
  );
}

/* ---------- RowActions: dropdown opens 3-dot ---------- */
function RowActions({ onEdit, onDelete, onStatus, currentStatus }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const [alignRight, setAlignRight] = useState(false);

  useLayoutEffect(() => {
    if (!open || !rootRef.current) return;
    const btnRect = rootRef.current.getBoundingClientRect();
    const menuW = 208;
    const gap = 8;
    setAlignRight(btnRect.left + menuW > window.innerWidth - gap);
  }, [open]);

  // close on outside / ESC
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        aria-label="Row menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <EllipsisVerticalIcon className="h-5 w-5" />
      </button>

      {open && (
        <div
          ref={menuRef}
          // ↓↓↓ key change
          className={`ring-black/5 absolute top-full z-20 mt-2 w-52 rounded-lg border border-slate-200 bg-white p-1 shadow-xl ring-1 dark:border-slate-700 dark:bg-slate-900 ${alignRight ? "right-0" : "left-0"}`}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <MenuBtn
            onClick={() => {
              onEdit();
              setOpen(false);
            }}
          >
            <PencilSquareIcon className="h-4 w-4" />
            Edit
          </MenuBtn>

          <div className="my-1 border-t border-slate-200 dark:border-slate-700" />

          <div className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Set status
          </div>

          {["active", "underMaintenance", "pending", "inactive"].map((s) => (
            <MenuBtn
              key={s}
              active={s === currentStatus}
              onClick={() => {
                if (s !== currentStatus) onStatus(s);
                setOpen(false);
              }}
            >
              {s === currentStatus ? (
                <CheckIcon className="h-4 w-4 text-emerald-500" />
              ) : (
                <span className="h-4 w-4" />
              )}
              {s}
            </MenuBtn>
          ))}

          <div className="my-1 border-t border-slate-200 dark:border-slate-700" />

          <MenuBtn
            danger
            onClick={() => {
              onDelete();
              setOpen(false);
            }}
          >
            <TrashIcon className="h-4 w-4" />
            Delete
          </MenuBtn>
        </div>
      )}
    </div>
  );
}

function MenuBtn({ children, onClick, active, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] transition ${
        danger
          ? "text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-900/30"
          : active
            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300"
            : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"
      }`}
    >
      {children}
    </button>
  );
}
