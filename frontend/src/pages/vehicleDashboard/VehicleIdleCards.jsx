import { useState } from "react";
import { useTranslation } from "react-i18next";

// ── helpers ──────────────────────────────────────────────────────────────────
const parseFuelTypes = (raw) => {
  try {
    return JSON.parse(raw ?? "[]");
  } catch {
    return [];
  }
};

const FUEL_COLORS = {
  diesel:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  petrol:
    "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  octen: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  cng: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300",
  lpg: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
};

const DOC_STATUS = (expired, expiring, t) => {
  if (expired > 0)
    return {
      label: t("expiredCount", { count: expired }),
      cls: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
      dot: "bg-red-500",
    };
  if (expiring > 0)
    return {
      label: t("expiringCount", { count: expiring }),
      cls: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
      dot: "bg-orange-400",
    };
  return {
    label: t("docsOk"),
    cls: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    dot: "bg-green-500",
  };
};

// ── single idle vehicle row ───────────────────────────────────────────────────
function IdleVehicleRow({ vehicle, index, t }) {
  const fuels = parseFuelTypes(vehicle.fuelType);
  const doc = DOC_STATUS(
    vehicle.documents?.expired ?? 0,
    vehicle.documents?.expiring ?? 0,
    t,
  );

  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white px-4 py-3 shadow-sm transition hover:shadow-md dark:border-green-600/20 dark:bg-green-900/10">
      {/* index */}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-400">
        {index + 1}
      </span>

      {/* vehicle info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">
          {vehicle.vehicleNo}
        </p>
        <p className="truncate text-xs text-gray-400 dark:text-gray-500">
          {vehicle.vehicleTypeName} · {vehicle.companyName}
        </p>
      </div>

      {/* fuel badges */}
      <div className="hidden shrink-0 gap-1 sm:flex">
        {fuels.slice(0, 2).map((f) => (
          <span
            key={f}
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${
              FUEL_COLORS[f] ?? "bg-gray-100 text-gray-600"
            }`}
          >
            {f}
          </span>
        ))}
        {fuels.length > 2 && (
          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500 dark:bg-gray-800">
            +{fuels.length - 2}
          </span>
        )}
      </div>

      {/* capacity */}
      <span className="hidden shrink-0 text-xs text-gray-500 dark:text-gray-400 md:block">
        {Number(vehicle.capacity).toLocaleString()} {vehicle.capacityUnit}
      </span>

      {/* odometer */}
      <span className="hidden shrink-0 text-xs text-gray-500 dark:text-gray-400 lg:block">
        {vehicle.currentOdometer != null
          ? vehicle.currentOdometer.toLocaleString() + " km"
          : "— km"}
      </span>

      {/* doc status badge */}
      <span
        className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${doc.cls}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${doc.dot}`} />
        {doc.label}
      </span>
    </div>
  );
}

// ── summary mini-cards ────────────────────────────────────────────────────────
function SummaryBar({ vehicles, t }) {
  const total = vehicles.length;
  const withExpired = vehicles.filter((v) => v.documents?.expired > 0).length;
  const withExpiring = vehicles.filter(
    (v) => v.documents?.expiring > 0 && v.documents?.expired === 0,
  ).length;
  const noOdometer = vehicles.filter((v) => v.currentOdometer == null).length;

  const items = [
    {
      label: t("idleVehicles"),
      value: total,
      color: "text-gray-700 dark:text-gray-200",
      bg: "bg-gray-50 dark:bg-gray-800/50",
    },
    {
      label: t("expiredDocs"),
      value: withExpired,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-50 dark:bg-red-900/20",
    },
    {
      label: t("expiringSoon"),
      value: withExpiring,
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-50 dark:bg-orange-900/20",
    },
    {
      label: t("noOdometer"),
      value: noOdometer,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-900/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((it) => (
        <div
          key={it.label}
          className={`rounded-xl px-4 py-3 ${it.bg} border border-gray-100 dark:border-gray-700`}
        >
          <p className={`text-2xl font-semibold leading-none ${it.color}`}>
            {it.value}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {it.label}
          </p>
        </div>
      ))}
    </div>
  );
}

// ── filter tabs ───────────────────────────────────────────────────────────────
// ── main export ───────────────────────────────────────────────────────────────
export default function VehicleIdleCards({ idleVehicles = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const FILTERS = ["all", "expired", "expiring", "ok"].map((key) => ({ key, label: t(`filters.${key}`) }));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const filtered = idleVehicles.filter((v) => {
    const matchSearch =
      v.vehicleNo.toLowerCase().includes(search.toLowerCase()) ||
      v.vehicleTypeName.toLowerCase().includes(search.toLowerCase());

    const expired = v.documents?.expired ?? 0;
    const expiring = v.documents?.expiring ?? 0;

    const matchFilter =
      filter === "all" ||
      (filter === "expired" && expired > 0) ||
      (filter === "expiring" && expiring > 0 && expired === 0) ||
      (filter === "ok" && expired === 0 && expiring === 0);

    return matchSearch && matchFilter;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleFilter = (key) => {
    setFilter(key);
    setPage(1);
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-14 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-gray-100 bg-gradient-to-br from-white p-5 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {t("idleVehicles")}
          </h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {t("idleDescription")}
          </p>
        </div>
        {/* search */}
        <div className="relative w-full sm:w-56">
          <svg
            className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder={t("searchVehicle")}
            value={search}
            onChange={handleSearch}
            className="w-full rounded-lg border border-gray-200 py-1.5 pl-8 pr-3 text-xs text-gray-700 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          />
        </div>
      </div>

      {/* summary bar */}
      <SummaryBar vehicles={idleVehicles} t={t} />

      {/* filter tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count =
            f.key === "all"
              ? idleVehicles.length
              : idleVehicles.filter((v) => {
                  const exp = v.documents?.expired ?? 0;
                  const expi = v.documents?.expiring ?? 0;
                  if (f.key === "expired") return exp > 0;
                  if (f.key === "expiring") return expi > 0 && exp === 0;
                  if (f.key === "ok") return exp === 0 && expi === 0;
                  return true;
                }).length;

          return (
            <button
              key={f.key}
              onClick={() => handleFilter(f.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                filter === f.key
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
            >
              {f.label}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                  filter === f.key
                    ? "bg-white/20 text-white"
                    : "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* list */}
      {paginated.length === 0 ? (
        <div className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
          {t("noVehicles")}
        </div>
      ) : (
        <div className="space-y-2">
          {paginated.map((v, i) => (
            <IdleVehicleRow
              key={v.vehicleId}
              vehicle={v}
              index={(page - 1) * PAGE_SIZE + i}
              t={t}
            />
          ))}
        </div>
      )}

      {/* pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-gray-400">
            {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} {t("of")} {filtered.length}
          </p>
          <div className="flex gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {t("prev")}
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`rounded-lg border px-3 py-1 text-xs transition ${
                  page === i + 1
                    ? "border-green-500 bg-green-600 text-white"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {t("next")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
