import { useState, useMemo } from "react";
import { Card, SectionLabel, GpsBadge, StatusBadge } from "../components/ui";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const COLUMNS = [
  { key: "vehicleNo", label: "Vehicle no.", sortable: true, width: "22%" },
  { key: "vehicleTypeName", label: "Type", sortable: true, width: "11%" },
  { key: "companyName", label: "Company", sortable: true, width: "22%" },
  { key: "ownership", label: "Ownership", sortable: true, width: "10%" },
  {
    key: "currentOdometer",
    label: "Odometer",
    sortable: true,
    width: "11%",
    align: "right",
  },
  { key: "vehicleStatus", label: "Status", sortable: false, width: "9%" },
  { key: "gps.status", label: "GPS", sortable: true, width: "9%" },
  {
    key: "gps.speed",
    label: "Speed",
    sortable: true,
    width: "6%",
    align: "right",
  },
];

const GPS_FILTER_OPTIONS = [
  "all",
  "moving",
  "idle",
  "stopped",
  "offline",
  "no_gps",
];

function SortIcon({ column, sortKey, sortDir }) {
  if (sortKey !== column) {
    return (
      <i
        className="ti ti-selector ml-1 text-gray-300 dark:text-gray-600"
        style={{ fontSize: 13 }}
        aria-hidden="true"
      />
    );
  }
  return (
    <i
      className={`ti ti-chevron-${sortDir === "asc" ? "up" : "down"} ml-1 text-blue-500`}
      style={{ fontSize: 13 }}
      aria-hidden="true"
    />
  );
}

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

export default function VehicleTable({ vehicles = [] }) {
  const [search, setSearch] = useState("");
  const [gpsFilter, setGpsFilter] = useState("all");
  const [sortKey, setSortKey] = useState("vehicleNo");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const handleSort = (key) => {
    if (!key) return;
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let rows = [...vehicles];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (v) =>
          v.vehicleNo?.toLowerCase().includes(q) ||
          v.numberPlate?.toLowerCase().includes(q) ||
          v.vehicleTypeName?.toLowerCase().includes(q) ||
          v.companyName?.toLowerCase().includes(q),
      );
    }

    if (gpsFilter !== "all") {
      rows = rows.filter((v) => v.gps?.status === gpsFilter);
    }

    rows.sort((a, b) => {
      const av = getNestedValue(a, sortKey) ?? "";
      const bv = getNestedValue(b, sortKey) ?? "";
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });

    return rows;
  }, [vehicles, search, gpsFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const gpsStatusCounts = useMemo(() => {
    return vehicles.reduce((acc, v) => {
      const s = v.gps?.status ?? "no_gps";
      acc[s] = (acc[s] ?? 0) + 1;
      return acc;
    }, {});
  }, [vehicles]);

  const gpsBadgeClass = {
    all: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    moving:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
    idle: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    stopped: "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    offline: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    no_gps: "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  };
  const gpsLabels = {
    all: "All",
    moving: "Moving",
    idle: "Idle",
    stopped: "Stopped",
    offline: "Offline",
    no_gps: "No GPS",
  };

  return (
    <>
      <SectionLabel>Vehicle list</SectionLabel>

      <Card padding={false}>
        {/* ── toolbar ── */}
        <div className="flex flex-col gap-2 border-b border-gray-100 px-4 py-3 dark:border-white/10 sm:flex-row sm:items-center">
          {/* search */}
          <div className="relative max-w-xs flex-1">
            <i
              className="ti ti-search absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              style={{ fontSize: 14 }}
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search vehicle, type, company..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-1.5 pl-8 pr-3 text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-400 dark:border-white/10 dark:bg-white/5 dark:text-gray-100"
            />
          </div>

          {/* GPS filter chips */}
          <div className="flex flex-wrap gap-1.5">
            {GPS_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  setGpsFilter(opt);
                  setPage(1);
                }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
                  gpsFilter === opt
                    ? gpsBadgeClass[opt]
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-white/5 dark:text-gray-400 dark:hover:bg-white/10"
                }`}
              >
                {gpsLabels[opt]}
                {opt !== "all" && gpsStatusCounts[opt] != null && (
                  <span className="ml-1 opacity-70">
                    {gpsStatusCounts[opt]}
                  </span>
                )}
                {opt === "all" && (
                  <span className="ml-1 opacity-70">{vehicles.length}</span>
                )}
              </button>
            ))}
          </div>

          {/* page size */}
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 text-[12px] text-gray-600 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </div>

        {/* ── table ── */}
        <div className="overflow-x-auto">
          <table
            className="w-full border-collapse text-[12px]"
            style={{ tableLayout: "fixed" }}
          >
            <colgroup>
              {COLUMNS.map((col) => (
                <col key={col.key} style={{ width: col.width }} />
              ))}
            </colgroup>
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/5">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className={`select-none px-3 py-2.5 font-medium text-gray-500 dark:text-gray-400 ${
                      col.align === "right" ? "text-right" : "text-left"
                    } ${col.sortable ? "cursor-pointer hover:text-gray-700 dark:hover:text-gray-200" : ""}`}
                    onClick={() => col.sortable && handleSort(col.key)}
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {col.label}
                      {col.sortable && (
                        <SortIcon
                          column={col.key}
                          sortKey={sortKey}
                          sortDir={sortDir}
                        />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={COLUMNS.length}
                    className="py-12 text-center text-[13px] text-gray-400"
                  >
                    <i
                      className="ti ti-search-off mb-2 block text-3xl opacity-40"
                      aria-hidden="true"
                    />
                    No vehicles match your filters
                  </td>
                </tr>
              ) : (
                paginated.map((v) => (
                  <tr
                    key={v.vehicleId}
                    className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50 dark:border-white/5 dark:hover:bg-white/5"
                  >
                    <td className="px-3 py-2.5">
                      <div
                        className="truncate font-medium text-gray-800 dark:text-gray-100"
                        title={v.vehicleNo}
                      >
                        {v.vehicleNo}
                      </div>
                      {v.numberPlate && v.numberPlate !== v.vehicleNo && (
                        <div className="truncate text-[11px] text-gray-400">
                          {v.numberPlate}
                        </div>
                      )}
                    </td>
                    <td className="truncate px-3 py-2.5 text-gray-600 dark:text-gray-300">
                      {v.vehicleTypeName}
                    </td>
                    <td
                      className="truncate px-3 py-2.5 text-gray-600 dark:text-gray-300"
                      title={v.companyName}
                    >
                      {v.companyName}
                    </td>
                    <td className="px-3 py-2.5 capitalize text-gray-600 dark:text-gray-300">
                      {v.ownership ?? (
                        <span className="text-gray-300 dark:text-gray-600">
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-gray-700 dark:text-gray-200">
                      {v.currentOdometer != null ? (
                        v.currentOdometer.toLocaleString()
                      ) : (
                        <span className="text-gray-300 dark:text-gray-600">
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={v.vehicleStatus} />
                    </td>
                    <td className="px-3 py-2.5">
                      <GpsBadge status={v.gps?.status} />
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-gray-700 dark:text-gray-200">
                      {v.gps?.speed != null && v.gps.speed > 0 ? (
                        <span className="text-green-600 dark:text-green-400">
                          {v.gps.speed}{" "}
                          <span className="text-[10px] text-gray-400">
                            km/h
                          </span>
                        </span>
                      ) : (
                        <span className="text-gray-300 dark:text-gray-600">
                          0
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── pagination ── */}
        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 dark:border-white/10">
          <p className="text-[12px] text-gray-400">
            Showing{" "}
            <span className="font-medium text-gray-600 dark:text-gray-300">
              {Math.min((page - 1) * pageSize + 1, filtered.length)}–
              {Math.min(page * pageSize, filtered.length)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-600 dark:text-gray-300">
              {filtered.length}
            </span>{" "}
            vehicles
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="rounded px-2 py-1 text-[12px] text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-white/10"
              aria-label="First page"
            >
              <i
                className="ti ti-chevrons-left"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded px-2 py-1 text-[12px] text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-white/10"
              aria-label="Previous page"
            >
              <i
                className="ti ti-chevron-left"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              />
            </button>

            {/* page numbers */}
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let p;
              if (totalPages <= 5) p = i + 1;
              else if (page <= 3) p = i + 1;
              else if (page >= totalPages - 2) p = totalPages - 4 + i;
              else p = page - 2 + i;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-7 w-7 rounded text-[12px] font-medium transition-all ${
                    page === p
                      ? "bg-blue-500 text-white"
                      : "text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="rounded px-2 py-1 text-[12px] text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-white/10"
              aria-label="Next page"
            >
              <i
                className="ti ti-chevron-right"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              />
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages || totalPages === 0}
              className="rounded px-2 py-1 text-[12px] text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-white/10"
              aria-label="Last page"
            >
              <i
                className="ti ti-chevrons-right"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </Card>
    </>
  );
}
