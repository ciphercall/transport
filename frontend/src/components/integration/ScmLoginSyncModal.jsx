import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";

import Button from "@/components/ui/Button";
import AuthService from "@/services/AuthService";

const SYNC_ITEMS = [
  { key: "categories", label: "Category" },
  { key: "subCategories", label: "Sub Category" },
  { key: "childCategories", label: "Child Category" },
  { key: "units", label: "Unit" },
  { key: "brands", label: "Brand" },
  { key: "products", label: "Product" },
];

const formatNumber = (value) => Number(value || 0).toLocaleString("en-BD");

const formatDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-BD", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const displayValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Empty";
  }

  if (typeof value === "boolean") {
    return value ? "True" : "False";
  }

  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  return String(value);
};

export default function ScmLoginSyncModal({ open, onClose }) {
  const service = useMemo(() => new AuthService(), []);
  const startedRef = useRef(false);

  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const runSync = useCallback(async () => {
    setSyncing(true);
    setResult(null);
    setError("");

    try {
      const response = await service.syncScmTransportMaster();
      setResult(response || {});
    } catch (err) {
      const status = err?.response?.status;

      if (status === 409) {
        setError(
          "অন্য একজন user বর্তমানে Supply Chain data sync করছেন। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
        );
      } else {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Supply Chain data sync failed.",
        );
      }
    } finally {
      setSyncing(false);
    }
  }, [service]);

  /*
  |--------------------------------------------------------------------------
  | Profile menu থেকে modal open হলে একবার sync হবে
  |--------------------------------------------------------------------------
  */
  useEffect(() => {
    if (!open) {
      startedRef.current = false;
      setResult(null);
      setError("");
      return;
    }

    // React StrictMode-এ একই open cycle-এ duplicate API call বন্ধ করবে।
    if (startedRef.current) return;

    startedRef.current = true;
    void runSync();
  }, [open, runSync]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || syncing) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, syncing, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const stats = result?.stats || {};
  const conflicts = Array.isArray(result?.conflicts) ? result.conflicts : [];

  const createdTotal = SYNC_ITEMS.reduce(
    (total, item) => total + Number(stats?.[item.key]?.created || 0),
    0,
  );

  const updatedTotal = SYNC_ITEMS.reduce(
    (total, item) => total + Number(stats?.[item.key]?.updated || 0),
    0,
  );

  const unchangedTotal = SYNC_ITEMS.reduce(
    (total, item) => total + Number(stats?.[item.key]?.unchanged || 0),
    0,
  );

  const conflictTotal = SYNC_ITEMS.reduce(
    (total, item) => total + Number(stats?.[item.key]?.conflict || 0),
    0,
  );

  const closeModal = () => {
    if (syncing) return;
    onClose?.();
  };

  return createPortal(
    <div
      className="bg-black/65 fixed inset-0 z-[999999] overflow-y-auto backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scm-sync-modal-title"
    >
      <div
        className="flex min-h-full items-start justify-center px-4 pb-8 pt-8 sm:pt-12 lg:pt-14"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !syncing) {
            closeModal();
          }
        }}
      >
        <div className="w-full max-w-5xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  error
                    ? "bg-red-100 dark:bg-red-900/40"
                    : conflictTotal > 0
                      ? "bg-amber-100 dark:bg-amber-900/40"
                      : "bg-blue-100 dark:bg-blue-900/40"
                }`}
              >
                <Icon
                  icon={
                    syncing
                      ? "svg-spinners:blocks-shuffle-3"
                      : error
                        ? "mdi:alert-circle-outline"
                        : conflictTotal > 0
                          ? "mdi:alert-outline"
                          : "mdi:database-sync"
                  }
                  className={`h-7 w-7 ${
                    error
                      ? "text-red-500"
                      : conflictTotal > 0
                        ? "text-amber-600 dark:text-amber-300"
                        : "text-blue-600 dark:text-blue-300"
                  }`}
                />
              </div>

              <div>
                <h5
                  id="scm-sync-modal-title"
                  className="font-semibold text-slate-900 dark:text-white"
                >
                  Supply Chain Data Sync
                </h5>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                  {syncing
                    ? "SCM master data থেকে Transport master data sync হচ্ছে।"
                    : "SCM master data sync result নিচে দেখানো হয়েছে।"}
                </p>
              </div>
            </div>

            {!syncing && (
              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white"
                aria-label="Close modal"
              >
                <Icon icon="heroicons:x-mark" className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="max-h-[calc(100vh-190px)] overflow-y-auto p-5">
            {syncing ? (
              <SyncLoading />
            ) : error ? (
              <SyncError error={error} onRetry={runSync} />
            ) : result ? (
              <>
                <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <SummaryCard
                    label="Created"
                    value={createdTotal}
                    icon="mdi:plus-circle-outline"
                    valueClassName="text-green-600 dark:text-green-400"
                  />
                  <SummaryCard
                    label="Updated"
                    value={updatedTotal}
                    icon="mdi:update"
                    valueClassName="text-blue-600 dark:text-blue-400"
                  />
                  <SummaryCard
                    label="Unchanged"
                    value={unchangedTotal}
                    icon="mdi:check-circle-outline"
                    valueClassName="text-slate-700 dark:text-slate-200"
                  />
                  <SummaryCard
                    label="Conflicts"
                    value={conflictTotal}
                    icon="mdi:alert-outline"
                    valueClassName="text-amber-600 dark:text-amber-400"
                  />
                </div>

                {conflictTotal > 0 && (
                  <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-800 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                    <Icon
                      icon="mdi:shield-alert-outline"
                      className="mt-0.5 h-6 w-6 shrink-0"
                    />
                    <div>
                      <div className="font-semibold">
                        Conflict data automatic update করা হয়নি
                      </div>
                      <div className="mt-1 text-sm">
                        একই primary ID আছে, কিন্তু Transport-এর পুরোনো business
                        data এবং SCM data আলাদা। নিচের details দেখে সিদ্ধান্ত
                        নিন। Transport-এর বর্তমান data নিরাপদ আছে।
                      </div>
                    </div>
                  </div>
                )}

                <SyncSummaryTable stats={stats} />

                {conflicts.length > 0 && (
                  <ConflictDetails conflicts={conflicts} />
                )}

                <div className="mt-4 grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400 sm:grid-cols-3">
                  <InfoItem label="Source" value={result?.source || "scm"} />
                  <InfoItem
                    label="SCM Generated At"
                    value={formatDateTime(result?.generatedAt)}
                  />
                  <InfoItem
                    label="Transport Synced At"
                    value={formatDateTime(result?.syncedAt)}
                  />
                </div>
              </>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-700">
            {!syncing && error && (
              <Button
                type="button"
                text="Try Again"
                icon="heroicons:arrow-path"
                className="btn-sm bg-warning-500"
                onClick={runSync}
              />
            )}

            <Button
              type="button"
              text={
                syncing
                  ? "Syncing..."
                  : error
                    ? "Close"
                    : conflictTotal > 0
                      ? "Review Complete"
                      : "Close"
              }
              icon={
                syncing
                  ? "svg-spinners:ring-resize"
                  : error
                    ? "heroicons:x-mark"
                    : "heroicons:check"
              }
              className={
                conflictTotal > 0
                  ? "btn-sm bg-amber-600"
                  : error
                    ? "btn-sm bg-slate-600"
                    : "btn-sm bg-primary-600"
              }
              disabled={syncing}
              onClick={closeModal}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function SyncSummaryTable({ stats }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead className="bg-slate-100 dark:bg-slate-900">
          <tr>
            <TableHead align="left">Data Type</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead>Unchanged</TableHead>
            <TableHead>Conflicts</TableHead>
            <TableHead>Total</TableHead>
          </tr>
        </thead>
        <tbody>
          {SYNC_ITEMS.map((item) => {
            const row = stats?.[item.key] || {};
            const created = Number(row.created || 0);
            const updated = Number(row.updated || 0);
            const unchanged = Number(row.unchanged || 0);
            const conflict = Number(row.conflict || 0);
            const total = created + updated + unchanged + conflict;

            return (
              <tr
                key={item.key}
                className="transition hover:bg-slate-50 dark:hover:bg-slate-700/40"
              >
                <TableCell align="left" className="font-medium">
                  {item.label}
                </TableCell>
                <TableCell className="font-medium text-green-600 dark:text-green-400">
                  {formatNumber(created)}
                </TableCell>
                <TableCell className="font-medium text-blue-600 dark:text-blue-400">
                  {formatNumber(updated)}
                </TableCell>
                <TableCell className="text-slate-500 dark:text-slate-400">
                  {formatNumber(unchanged)}
                </TableCell>
                <TableCell className="font-semibold text-amber-600 dark:text-amber-400">
                  {formatNumber(conflict)}
                </TableCell>
                <TableCell className="font-semibold text-slate-800 dark:text-white">
                  {formatNumber(total)}
                </TableCell>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ConflictDetails({ conflicts }) {
  return (
    <div className="mt-5">
      <div className="mb-3 flex items-center gap-2">
        <Icon
          icon="mdi:alert-decagram-outline"
          className="h-6 w-6 text-amber-600"
        />
        <h6 className="font-semibold text-slate-900 dark:text-white">
          Conflict Details ({formatNumber(conflicts.length)})
        </h6>
      </div>

      <div className="space-y-3">
        {conflicts.map((conflict, index) => (
          <details
            key={`${conflict.entityType}-${conflict.id}-${index}`}
            className="group overflow-hidden rounded-lg border border-amber-200 bg-white dark:border-amber-800 dark:bg-slate-900"
            open={index === 0}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 hover:bg-amber-50 dark:hover:bg-amber-950/20">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                    {conflict.entityLabel || conflict.entityType}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    ID: {conflict.id}
                  </span>
                </div>
                <div className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                  {conflict.displayName || "-"}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-amber-700 dark:text-amber-300">
                  {formatNumber(conflict?.changedFields?.length)} field(s)
                </span>
                <Icon
                  icon="heroicons:chevron-down"
                  className="h-5 w-5 transition group-open:rotate-180"
                />
              </div>
            </summary>

            <div className="border-t border-amber-200 p-4 dark:border-amber-800">
              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700">
                <table className="w-full min-w-[650px] border-collapse text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-800">
                    <tr>
                      <TableHead align="left">Field</TableHead>
                      <TableHead align="left">
                        Transport Current Value
                      </TableHead>
                      <TableHead align="left">SCM Incoming Value</TableHead>
                    </tr>
                  </thead>
                  <tbody>
                    {(conflict.changedFields || []).map((field, fieldIndex) => (
                      <tr key={`${field.field}-${fieldIndex}`}>
                        <TableCell align="left" className="font-medium">
                          {field.label || field.field}
                        </TableCell>
                        <TableCell align="left">
                          <span className="break-all rounded bg-red-50 px-2 py-1 text-red-700 dark:bg-red-950/30 dark:text-red-300">
                            {displayValue(field.localValue)}
                          </span>
                        </TableCell>
                        <TableCell align="left">
                          <span className="break-all rounded bg-green-50 px-2 py-1 text-green-700 dark:bg-green-950/30 dark:text-green-300">
                            {displayValue(field.scmValue)}
                          </span>
                        </TableCell>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

function SyncLoading() {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/30">
        <Icon
          icon="svg-spinners:ring-resize"
          className="h-12 w-12 text-blue-600"
        />
      </div>
      <h6 className="mt-5 font-semibold text-slate-900 dark:text-white">
        SCM data sync হচ্ছে...
      </h6>
      <p className="mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
        Category, Sub Category, Child Category, Unit, Brand এবং Product check
        হতে কিছু সময় লাগতে পারে। অনুগ্রহ করে অপেক্ষা করুন।
      </p>
    </div>
  );
}

function SyncError({ error, onRetry }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
      <div className="flex items-start gap-3">
        <Icon
          icon="mdi:alert-circle-outline"
          className="mt-0.5 h-7 w-7 shrink-0"
        />
        <div className="flex-1">
          <div className="font-semibold">Supply Chain sync failed</div>
          <div className="mt-1 text-sm">{error}</div>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline"
          >
            <Icon icon="heroicons:arrow-path" className="h-4 w-4" />
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, icon, valueClassName = "" }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center gap-2">
        <Icon icon={icon} className="h-5 w-5 text-blue-500" />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
      <div className={`mt-2 text-2xl font-bold ${valueClassName}`}>
        {formatNumber(value)}
      </div>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <div className="font-medium text-slate-700 dark:text-slate-300">
        {label}
      </div>
      <div className="mt-1 break-words">{value}</div>
    </div>
  );
}

function TableHead({ children, align = "right" }) {
  return (
    <th
      className={`border-b border-slate-200 px-4 py-3 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200 ${
        align === "left" ? "text-left" : "text-right"
      }`}
    >
      {children}
    </th>
  );
}

function TableCell({ children, align = "right", className = "" }) {
  return (
    <td
      className={`border-b border-slate-100 px-4 py-3 dark:border-slate-700 ${
        align === "left" ? "text-left" : "text-right"
      } ${className}`}
    >
      {children}
    </td>
  );
}
