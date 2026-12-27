import { useId, useMemo, useState } from "react";
import {
  FiArrowDown,
  FiArrowUp,
  FiChevronsUp,
  FiChevronLeft,
  FiChevronRight,
  FiColumns,
  FiInbox,
  FiRefreshCw,
} from "react-icons/fi";

export const tableButton =
  "inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700";
export const tableInput =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100";

/** Client-side table. Columns: { id, header, accessor(row), cell(row), align, hidden, hideable, sortable }. */
export default function GlobalTable({
  columns,
  rows,
  rowKey = "id",
  title,
  description,
  loading = false,
  error,
  onRetry,
  toolbar,
  labels = {},
  initialPageSize = 10,
  resetKey,
  locale = "en",
}) {
  const id = useId();
  const l = {
    columns: "Columns",
    compact: "Compact rows",
    perPage: "Rows per page",
    previous: "Previous page",
    next: "Next page",
    empty: "No results found",
    emptyHint: "Try changing your search or filters.",
    loading: "Loading records…",
    retry: "Try again",
    of: "of",
    page: "Page",
    records: "records",
    ...labels,
  };
  const [hidden, setHidden] = useState(() =>
    columns.filter((c) => c.hidden).map((c) => c.id),
  );
  const [compact, setCompact] = useState(false);
  const [sort, setSort] = useState({ id: null, direction: "asc" });
  const [pagination, setPagination] = useState({ page: 1, resetKey });
  const [pageSize, setPageSize] = useState(initialPageSize);
  const visible = columns.filter((c) => !hidden.includes(c.id));
  const sorted = useMemo(() => {
    const column = columns.find((c) => c.id === sort.id);
    if (!column?.accessor) return rows;
    return [...rows].sort((a, b) => {
      const av = column.accessor(a),
        bv = column.accessor(b);
      if (av == null) return bv == null ? 0 : 1;
      if (bv == null) return -1;
      const result =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv), locale, {
              numeric: true,
              sensitivity: "base",
            });
      return sort.direction === "asc" ? result : -result;
    });
  }, [rows, columns, sort, locale]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page =
    pagination.resetKey === resetKey ? Math.min(pagination.page, pages) : 1;
  const start = (page - 1) * pageSize;
  const go = (value) => setPagination({ page: value, resetKey });
  const changeSort = (column) => {
    setSort((current) => ({
      id: column.id,
      direction:
        current.id === column.id && current.direction === "asc"
          ? "desc"
          : "asc",
    }));
    go(1);
  };

  return (
    <section
      aria-labelledby={id}
      className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 dark:border-slate-700">
        <div>
          <div className="flex items-center gap-2.5">
            <h2
              id={id}
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              {title}
            </h2>
            <span className="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
              {loading || error ? "—" : rows.length}
            </span>
          </div>
          {description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          <button
            type="button"
            className={tableButton}
            aria-pressed={compact}
            onClick={() => setCompact(!compact)}
          >
            <FiChevronsUp aria-hidden="true" />
            {l.compact}
          </button>
          <details className="relative">
            <summary className={`${tableButton} cursor-pointer list-none`}>
              <FiColumns aria-hidden="true" />
              {l.columns}
            </summary>
            <div className="absolute right-0 z-30 mt-2 max-h-80 w-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-600 dark:bg-slate-800">
              {columns
                .filter((c) => c.hideable !== false)
                .map((c) => (
                  <label
                    key={c.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <input
                      type="checkbox"
                      className="accent-primary-500"
                      checked={!hidden.includes(c.id)}
                      disabled={visible.length === 1 && !hidden.includes(c.id)}
                      onChange={() =>
                        setHidden((current) =>
                          current.includes(c.id)
                            ? current.filter((key) => key !== c.id)
                            : [...current, c.id],
                        )
                      }
                    />
                    {c.header}
                  </label>
                ))}
            </div>
          </details>
        </div>
      </div>
      <div className="max-h-[640px] overflow-auto" aria-busy={loading}>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{title}</caption>
          <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-900">
            <tr>
              {visible.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={
                    sort.id === column.id
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : column.accessor && column.sortable !== false
                        ? "none"
                        : undefined
                  }
                  className={`whitespace-nowrap border-b border-slate-200 px-5 py-3.5 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400 ${column.align === "right" ? "text-right" : ""}`}
                >
                  {column.accessor && column.sortable !== false ? (
                    <button
                      type="button"
                      onClick={() => changeSort(column)}
                      className={`inline-flex items-center gap-2 rounded focus-visible:outline-primary-500 ${sort.id === column.id ? "text-primary-600 dark:text-primary-300" : ""}`}
                    >
                      {column.header}
                      {sort.id === column.id && sort.direction === "desc" ? (
                        <FiArrowDown aria-hidden="true" />
                      ) : (
                        <FiArrowUp
                          className={sort.id === column.id ? "" : "opacity-30"}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
            {loading || error || !rows.length ? (
              <tr>
                <td colSpan={visible.length} className="px-5 py-20 text-center">
                  <div
                    role={error ? "alert" : "status"}
                    className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400"
                  >
                    {loading ? (
                      <FiRefreshCw className="animate-spin text-2xl text-primary-500" />
                    ) : (
                      <FiInbox className="text-3xl" />
                    )}
                    <p className="font-medium">
                      {loading ? l.loading : error || l.empty}
                    </p>
                    {!loading && !error && (
                      <p className="text-xs">{l.emptyHint}</p>
                    )}
                    {error && onRetry && (
                      <button className={tableButton} onClick={onRetry}>
                        {l.retry}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              sorted.slice(start, start + pageSize).map((row) => (
                <tr
                  key={typeof rowKey === "function" ? rowKey(row) : row[rowKey]}
                  className="transition-colors hover:bg-primary-50/60 dark:hover:bg-primary-500/5"
                >
                  {visible.map((column) => (
                    <td
                      key={column.id}
                      className={`px-5 ${compact ? "py-2" : "py-4"} text-slate-600 dark:text-slate-300 ${column.align === "right" ? "text-right tabular-nums" : ""} ${column.className || ""}`}
                    >
                      {column.cell
                        ? column.cell(row)
                        : (column.accessor?.(row) ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <p aria-live="polite">
          {loading || error
            ? "—"
            : `${rows.length ? start + 1 : 0}–${Math.min(start + pageSize, rows.length)} ${l.of} ${rows.length} ${l.records}`}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2">
            {l.perPage}
            <select
              className={`${tableInput} !h-8 !w-16 !px-2 !text-xs`}
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                go(1);
              }}
            >
              {[...new Set([10, 25, 50, 100, initialPageSize])]
                .sort((a, b) => a - b)
                .map((size) => (
                  <option key={size}>{size}</option>
                ))}
            </select>
          </label>
          <span>
            {l.page} {page} {l.of} {pages}
          </span>
          <button
            className={tableButton}
            aria-label={l.previous}
            disabled={page === 1 || loading || !!error}
            onClick={() => go(page - 1)}
          >
            <FiChevronLeft />
          </button>
          <button
            className={tableButton}
            aria-label={l.next}
            disabled={page === pages || loading || !!error}
            onClick={() => go(page + 1)}
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
