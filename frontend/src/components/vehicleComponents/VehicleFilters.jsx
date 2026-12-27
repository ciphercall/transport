import React from "react";

const VEHICLE_TYPES = [
  "",
  "Truck",
  "Van",
  "Car",
  "Pickup",
  "Mini Truck",
  "Others",
];
const STATUS = ["", "active", "underMaintenance", "pending", "inactive"];

export default function VehicleFilters({
  values,
  onChange,
  onSearch,
  onReset,
}) {
  const inputCls =
    "h-10 w-full rounded-lg border px-3 text-sm outline-none ring-indigo-500/60 focus:ring-2 " +
    "bg-white text-slate-900 border-slate-300 " +
    "dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700";

  // gradient style for Reset
  const resetBtnCls =
    "h-10 rounded-lg px-4 text-sm font-medium text-white shadow-sm transition " +
    "bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 " +
    "dark:from-purple-600 dark:to-indigo-700 dark:hover:from-purple-700 dark:hover:to-indigo-800 " +
    "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 " +
    "dark:focus:ring-offset-slate-900";

  return (
    <div
      className={
        // light: subtle white card; dark: soft dark card
        "rounded-xl border p-3 shadow-sm " +
        "border-slate-200 bg-white/90" +
        "dark:border-slate-700 dark:bg-slate-900/60"
      }
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <input
          className={inputCls}
          placeholder="Vehicle No"
          value={values.vehicleNo}
          onChange={(e) => onChange("vehicleNo", e.target.value)}
        />

        <select
          className={inputCls}
          value={values.vehicleType}
          onChange={(e) => onChange("vehicleType", e.target.value)}
        >
          {VEHICLE_TYPES.map((t) => (
            <option key={t} value={t} className="dark:bg-slate-900">
              {t || "Vehicle Type"}
            </option>
          ))}
        </select>

        <select
          className={inputCls}
          value={values.status}
          onChange={(e) => onChange("status", e.target.value)}
        >
          {STATUS.map((s) => (
            <option key={s} value={s} className="dark:bg-slate-900">
              {s || "-- Status --"}
            </option>
          ))}
        </select>

        <input
          type="date"
          className={inputCls}
          value={values.start}
          onChange={(e) => onChange("start", e.target.value)}
        />

        <input
          type="date"
          className={inputCls}
          value={values.end}
          onChange={(e) => onChange("end", e.target.value)}
        />

        <div className="flex items-end gap-2">
          <button
            onClick={onSearch}
            className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            Search
          </button>

          <button onClick={onReset} className={resetBtnCls}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
