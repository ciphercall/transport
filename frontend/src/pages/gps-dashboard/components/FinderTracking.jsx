import useGpsTranslation from "@/pages/gps-dashboard/useGpsTranslation";
import { useEffect, useState } from "react";
import VtsFinder from "@/services/VtsFinder";
import VehicleTrackingPanel from "./VehicleTrackingPanel";

export default function FinderTracking({
  onVehiclesChange,
  onLocationsChange,
}) {
  const t = useGpsTranslation();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    VtsFinder.getVhicle({}, { signal: controller.signal })
      .then((items) => {
        if (!controller.signal.aborted) {
          setVehicles(items);
          onVehiclesChange?.(items);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setVehicles([]);
        const code = err.response?.data?.code;
        const messages = {
          finder_auth_failed:
            "Finder authorization failed. Please check the configured API token.",
          finder_not_configured:
            "GPS is not configured on the server. Please contact your administrator.",
          gps_forbidden:
            "You do not have permission to view the GPS dashboard.",
          finder_connection_failed:
            "The server could not connect to Finder. Please retry.",
        };
        setError(
          messages[code] || "Unable to load Finder vehicles. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm text-red-600 dark:text-red-400"
        >
          <span>{t(error)}</span>
          <button
            type="button"
            onClick={() => setReload((value) => value + 1)}
            disabled={loading}
            className="underline disabled:opacity-50"
          >
            {t("Retry")}
          </button>
        </div>
      )}
      <VehicleTrackingPanel
        vehicles={vehicles}
        loading={loading}
        onLocationsChange={onLocationsChange}
      />
    </div>
  );
}
