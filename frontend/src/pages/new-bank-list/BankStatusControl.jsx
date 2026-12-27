import { Dialog, Menu } from "@headlessui/react";
import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, useState } from "react";
import {
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import BankListService from "@/services/BankListService";
import { tableButton } from "@/components/ui/global-table/GlobalTable";

function StatusBadge({ status, l }) {
  const active = status?.toLowerCase() === "active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`}
      />
      {l[status?.toLowerCase()] || status || "—"}
    </span>
  );
}

// Portal keeps the menu visible inside the table's scroll container, including its last row.
function StatusMenu({ anchor, row, l, onSelect }) {
  const [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    const place = () => {
      const rect = anchor.current?.getBoundingClientRect();
      if (!rect) return;
      const below = window.innerHeight - rect.bottom >= 150;
      setPosition({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 216)),
        ...(below
          ? { top: rect.bottom + 6 }
          : { bottom: window.innerHeight - rect.top + 6 }),
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);
  return createPortal(
    <Menu.Items
      static
      style={{ ...position, visibility: position ? "visible" : "hidden" }}
      className="fixed z-[9999] w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl outline-none dark:border-slate-600 dark:bg-slate-800"
    >
      <p className="px-2.5 pb-2 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {l.choose}
      </p>
      {["active", "inactive"].map((status) => (
        <Menu.Item key={status} disabled={row.status?.toLowerCase() === status}>
          {({ active, disabled }) => (
            <button
              type="button"
              onClick={() => onSelect(row, status)}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-left ${active ? "bg-primary-50 dark:bg-primary-500/10" : ""} ${disabled ? "cursor-default" : "cursor-pointer"}`}
            >
              <StatusBadge status={status} l={l} />
              {disabled && (
                <FiCheck
                  aria-label={l.current}
                  className="mr-2 text-primary-500 dark:text-primary-300"
                />
              )}
            </button>
          )}
        </Menu.Item>
      ))}
    </Menu.Items>,
    document.body,
  );
}

export default function BankStatusControl({ row, canChange, onSelect, l }) {
  const anchor = useRef(null);
  if (!canChange) return <StatusBadge status={row.status} l={l} />;
  return (
    <Menu as="div" className="inline-flex">
      {({ open }) => (
        <>
          <Menu.Button
            ref={anchor}
            aria-label={`${l.change}: ${row.bankName} (${row.accountNo || "—"})`}
            className="inline-flex items-center gap-1 rounded-full pr-2 text-slate-400 transition hover:ring-2 hover:ring-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:hover:ring-primary-500/30"
          >
            <StatusBadge status={row.status} l={l} />
            <FiChevronDown
              aria-hidden="true"
              className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}
            />
          </Menu.Button>
          {open && (
            <StatusMenu anchor={anchor} row={row} l={l} onSelect={onSelect} />
          )}
        </>
      )}
    </Menu>
  );
}

export function BankStatusDialog({
  selection,
  canChange,
  onClose,
  onSuccess,
  l,
}) {
  const { row, status } = selection;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const inFlight = useRef(false);
  const cancelRef = useRef(null);
  async function save() {
    if (!canChange || inFlight.current || row.status?.toLowerCase() === status)
      return;
    inFlight.current = true;
    setSaving(true);
    setError(false);
    try {
      await new BankListService().updateStatus(row.id, status);
    } catch {
      setError(true);
      setSaving(false);
      inFlight.current = false;
      return;
    }
    toast.success(l.success);
    onSuccess(row.id, status);
  }
  return (
    <Dialog
      open
      onClose={() => !inFlight.current && onClose()}
      initialFocus={cancelRef}
      className="relative z-[99999]"
    >
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
        aria-hidden="true"
      />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <Dialog.Panel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between gap-3">
            <Dialog.Title className="text-lg font-semibold text-slate-900 dark:text-white">
              {l.title}
            </Dialog.Title>
            <button
              type="button"
              disabled={saving}
              aria-label={l.close}
              onClick={onClose}
              className={`${tableButton} !min-h-8 !border-transparent !px-2`}
            >
              <FiX />
            </button>
          </div>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {l.description}
          </Dialog.Description>
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
            <p className="break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
              {row.bankName}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              {row.accountNo || "—"}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <StatusBadge status={row.status} l={l} />
              <FiArrowRight aria-label={l.to} className="text-slate-400" />
              <StatusBadge status={status} l={l} />
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-danger-50 p-3 text-sm text-danger-700 dark:bg-danger-500/10 dark:text-danger-300"
            >
              {l.error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <button
              ref={cancelRef}
              type="button"
              className={tableButton}
              disabled={saving}
              onClick={onClose}
            >
              {l.cancel}
            </button>
            <button
              type="button"
              disabled={saving || !canChange}
              onClick={save}
              aria-busy={saving}
              className={`${tableButton} !border-primary-500 !bg-primary-500 !text-white hover:!bg-primary-600`}
            >
              {saving ? (
                <FiRefreshCw className="animate-spin" aria-hidden="true" />
              ) : (
                <FiCheck aria-hidden="true" />
              )}
              {saving ? l.saving : error ? l.retry : l.confirm}
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
