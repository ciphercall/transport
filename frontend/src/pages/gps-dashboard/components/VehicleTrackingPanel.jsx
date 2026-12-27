import useGpsTranslation from "@/pages/gps-dashboard/useGpsTranslation";
import { useEffect, useState } from "react";
import { FiMapPin } from "react-icons/fi";
import { SelectField } from "@/components/ui/FromField.jsx";
import RouteCalendar from "./RouteCalendar";
import useFinderLocations from "../hooks/useFinderLocations";
import useFinderHistory from "../hooks/useFinderHistory";
import VehicleTrackingMap from "./VehicleTrackingMap";
import VehicleStatusIcons from "./VehicleStatusIcons";
import latestLocationsIllustration from "@/assets/images/gps/latest-locations.png";
import {
  filterHistory,
  validPoint,
} from "../data/tracking";

const todayUTC = () => new Date().toISOString().slice(0, 10);

export default function VehicleTrackingPanel({
  vehicles = [],
  loading = false,
  onLocationsChange,
}) {
  const t = useGpsTranslation();
  const [vehicleIds, setVehicleIds] = useState([]);
  const [mode, setMode] = useState("location");
  const [dates, setDates] = useState(() => [todayUTC()]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const resetDates = () => setDates([todayUTC()]);
  const selectedVehicles = vehicles.filter((vehicle) =>
    vehicleIds.includes(String(vehicle.vehicleId)),
  );
  const selected = selectedVehicles[0];
  const live = useFinderLocations(
    vehicles.map((vehicle) => String(vehicle.vehicleId)),
    mode === "location",
  );
  useEffect(() => {
    onLocationsChange?.(live.points);
  }, [live.points, onLocationsChange]);
  const invalidRange = !dates.length || (dates.length === 1 && startTime && endTime && startTime >= endTime);
  const route = useFinderHistory(
    selected?.vehicleId,
    dates,
    mode === "history",
    startTime,
    endTime,
  );
  const history = route.points;
  const locationById = new Map(live.points.map((point) => [String(point.vehicleId), point]));
  const locations = vehicles.flatMap((vehicle) => {
        const point = locationById.get(String(vehicle.vehicleId));
        return validPoint(point)
          ? [{ ...point, vehicleNo: vehicle.vehicleNo }]
          : [];
      });
  const points =
    mode === "history"
      ? dates
          .flatMap((date) =>
            filterHistory(history, `${date}T00:00:00`, `${date}T23:59:59`),
          )
          .sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt))
      : locations.filter(validPoint);
  const missing = (selectedVehicles.length ? selectedVehicles : vehicles).filter(
    (vehicle) =>
      !points.some(
        (point) => String(point.vehicleId) === String(vehicle.vehicleId),
      ),
  );
  const message = mode === "history" && !selected
    ? t("Select vehicles to view their latest locations or a vehicle's route history.")
    : mode === "location" && live.loading
      ? t("Loading latest vehicle locations…")
      : mode === "location" && live.error
        ? t(live.error)
        : mode === "history" && invalidRange
          ? t("Select at least one day on the calendar.")
          : mode === "history" && route.loading
            ? t("Loading route history…")
            : mode === "history" && route.error
              ? t(route.failedDates?.length ? "Unable to load route for {{dates}}. Please retry." : route.error, { dates: route.failedDates?.join(", ") })
              : !points.length
                ? mode === "history"
                  ? t("No route history available for this vehicle and date range.")
                  : t("No location available for the selected vehicles.")
                : mode === "history" && points.length === 1
                  ? t("Only one recorded point is available. A route needs at least two points.")
                  : mode === "location" && missing.length
                    ? t("Location unavailable: {{vehicles}}", { vehicles: missing.map((vehicle) => vehicle.vehicleNo).join(", ") })
                    : null;
  const selectedPoint = selected ? locationById.get(String(selected.vehicleId)) : null;
  const options = vehicles.map((vehicle) => ({
    value: String(vehicle.vehicleId),
    label: vehicle.vehicleNo,
    point: locationById.get(String(vehicle.vehicleId)),
  }));

  return (
    <section
      className="overflow-hidden rounded-2xl border-[1.5px] dark:border border-emerald-400/70 bg-gradient-to-br from-emerald-400/10 via-white/50 to-emerald-100/10 dark:to-transparent shadow-sm dark:border-emerald-400/15 dark:from-emerald-400/5 dark:via-white/[0.02]"
      aria-label={t("Vehicle location and history")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50/50 p-5 dark:border-gray-700 dark:bg-emerald-950/40">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{t("Tracking workspace")}</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t("Choose a tracking mode, then select your vehicle.")}</p>
        </div>
        <div
          aria-hidden="true"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100/70 text-emerald-600 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
        >
          <span className="absolute inset-1 rounded-full border border-emerald-400/50 motion-safe:animate-ping motion-safe:[animation-duration:2.8s]" />
          <FiMapPin size={21} className="relative motion-safe:animate-pulse motion-safe:[animation-duration:2.8s]" />
        </div>
      </div>
      <div className="grid min-w-0 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 dark:border-gray-700 lg:border-b-0 lg:border-r">
          <div className="min-w-0 space-y-4">
            <div
              className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-900"
              role="group"
              aria-label={t("Tracking mode")}
            >
              {[
                { value: "location", label: t("Latest locations") },
                { value: "history", label: t("Route history") },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={mode === item.value}
                  onClick={() => {
                    setMode(item.value);
                    if (item.value === "history" && mode !== "history") {
                      setVehicleIds((ids) => ids.slice(0, 1));
                      resetDates();
                    }
                  }}
                  className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 ${mode === item.value ? "bg-emerald-600 text-white shadow-sm" : "text-gray-500 hover:text-emerald-700 dark:text-gray-400 dark:hover:text-emerald-400"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              <label htmlFor="tracking-vehicles">
                {mode === "location" ? t("Vehicles") : t("Vehicle")}
              </label>
              <SelectField
                name="tracking-vehicles"
                options={options}
                value={mode === "location" ? vehicleIds : (vehicleIds[0] ?? "")}
                isMultiple={mode === "location"}
                disabled={loading}
                isSearchable
                isClearable
                onChange={(event) => {
                  setVehicleIds(
                    mode === "location"
                      ? event.target.value
                      : event.target.value
                        ? [event.target.value]
                        : [],
                  );
                  resetDates();
                }}
                placeholder={
                  mode === "location" ? "Select vehicles…" : "Select vehicle…"
                }
                formatOptionLabel={(option, { context }) => context === "menu" ? (
                  <span className="flex items-center justify-between gap-3"><span>{option.label}</span><VehicleStatusIcons point={option.point} compact /></span>
                ) : option.label}
              />
              {mode === "location" && selectedPoint && <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400"><span>{selected.vehicleNo}</span><VehicleStatusIcons point={selectedPoint} /></div>}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {mode === "history"
                ? t("Select one vehicle and calendar days to view its full route in UTC.")
                : t("Select multiple vehicles to compare their latest available positions.")}
            </p>
          </div>
          {mode === "location" && (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-transparent to-emerald-100/40 px-4 py-5 text-center dark:to-emerald-400/5">
              <img
                src={latestLocationsIllustration}
                alt={t("Cartoon truck on a map with a green location pin")}
                width={260}
                height={260}
                className="h-40 w-40 object-contain lg:h-auto lg:w-full lg:max-w-[260px]"
              />
              <p className="mt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">{t("Your fleet, on the map")}</p>
              <p className="mt-1 max-w-[250px] text-xs leading-relaxed text-gray-500 dark:text-gray-400">{t("Choose vehicles above to see their latest available GPS locations.")}</p>
            </div>
          )}
          {mode === "history" && (
            <div className="w-full min-w-0">
              <RouteCalendar
                dates={dates}
                today={todayUTC()}
                startTime={startTime}
                endTime={endTime}
                onStartTimeChange={setStartTime}
                onEndTimeChange={setEndTime}
                onChange={(values) => {
                  setDates(values);
                  if (mode !== "history") {
                    setMode("history");
                    setVehicleIds((ids) => ids.slice(0, 1));
                  }
                }}
              />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
            <span>
              {selectedVehicles.length
                ? selectedVehicles
                    .map((vehicle) => vehicle.vehicleNo)
                    .join(", ")
                : t("No vehicle selected")}
              {points.length > 0 &&
                ` · ${t("{{count}} recorded points", { count: points.length })}`}
            </span>
            {mode === "history" ? (
              <span>
                <span className="text-blue-600">{t("● Start")}</span> ·{" "}
                <span className="text-green-600">{t("● End / ━ Route")}</span>{" "}{t("· ○ Day divider (UTC) · GPS popup times shown in your local timezone")}{" "}{selected && (
                  <button
                    type="button"
                    onClick={route.refresh}
                    disabled={route.loading || invalidRange}
                    className="ml-3 text-green-700 underline disabled:opacity-50 dark:text-green-400"
                  >
                    {route.loading ? t("Loading…") : t("Refresh route")}
                  </button>
                )}
              </span>
            ) : (
              <span className="flex items-center gap-3">{t("Latest available GPS positions")}{selected && (
                  <button
                    type="button"
                    onClick={live.refresh}
                    disabled={live.loading}
                    className="text-green-700 underline disabled:opacity-50 dark:text-green-400"
                  >
                    {live.loading ? t("Loading…") : t("Refresh locations")}
                  </button>
                )}
              </span>
            )}
          </div>
          {message && (
            <p
              role="status"
              className="shrink-0 border-t border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              {message}
            </p>
          )}
          <VehicleTrackingMap
            points={points}
            focusPoints={mode === "location" && selectedVehicles.length ? locations.filter((point) => vehicleIds.includes(String(point.vehicleId))) : undefined}
            historyMode={mode === "history"}
            vehicleNo={selected?.vehicleNo}
            fuelEfficiency={
              selected?.fuelEfficiency ?? selected?.fuel_efficiency
            }
          />
        </div>
      </div>
    </section>
  );
}
