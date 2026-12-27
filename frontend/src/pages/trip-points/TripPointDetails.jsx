import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import TripPointService from "@/services/TripPointService";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import {
  TruckIcon,
  MapPinIcon,
  ClipboardDocumentListIcon,
  UserCircleIcon,
} from "@heroicons/react/24/solid";
import { formatDateTime } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

const tripPointService = new TripPointService();

export default function TripPointDetails() {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "tripPointsPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const res = await tripPointService.getOne(id);
        setData(res);
      } catch (err) {
        console.error("❌ Failed to load details:", err);
        toast.error(t("detailsLoadError"));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, t]);

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  if (loading)
    return (
      <div className="p-10 text-center text-slate-400 dark:text-slate-300">
        {t("loadingDetails")}
      </div>
    );
  if (!data)
    return (
      <div className="p-10 text-center text-slate-400 dark:text-slate-300">
        {t("noDataFound")}
      </div>
    );

  // Row
  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between border-b border-slate-100 py-2 dark:border-slate-700">
      <span className="text-sm font-medium text-slate-500 dark:text-slate-300">
        {label}
      </span>
      <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
        {value || "-"}
      </span>
    </div>
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <TruckIcon className="h-7 w-7 text-primary-500" />
            {t("tripPointDetails")}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t("detailsOverview")}
          </p>
        </div>
        <Link to="/trip-points">
          <Button
            icon="heroicons:arrow-left"
            title={t("back")}
            aria-label={t("back")}
            className="btn-sm bg-primary-500 text-white hover:bg-primary-600"
          >
            {t("back")}
          </Button>
        </Link>
      </div>

      {/* Main  */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
        {/* Header strip */}
        <div className="flex items-center justify-between bg-gradient-to-r from-primary-600 to-primary-400 px-6 py-3 text-white">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <MapPinIcon className="h-5 w-5" /> {t("tripAreaInformation")}
          </h3>
          <span className="text-sm opacity-90">
            {data.status === "active" ? (
              <span className="rounded-lg bg-green-500/20 px-3 py-1 font-semibold text-green-100">
                {t("active")}
              </span>
            ) : (
              <span className="rounded-lg bg-red-500/20 px-3 py-1 font-semibold text-red-100">
                {t("inactive")}
              </span>
            )}
          </span>
        </div>

        {/* Trip info */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-2">
            <InfoRow label={t("trip")} value={data.trip?.tripTitle} />
            <InfoRow
              label={t("pointType")}
              value={
                data.point_type === "load"
                  ? `🟢 ${t("loadPoint")}`
                  : `🔵 ${t("unloadPoint")}`
              }
            />
          </div>

          <div className="space-y-2">
            <InfoRow
              label={t("area")}
              value={
                (isBangla && data.area?.area_name_bn) ||
                data.area?.area_name_en ||
                data.area?.area_name_bn
              }
            />

            <InfoRow
              label={t("sequence")}
              value={data.loadUnloadSequence || "-"}
            />
          </div>

          <div className="space-y-2">
            <InfoRow
              label={t("arrivalTime")}
              // value={
              //   data.reach_time
              //     ? new Date(data.reach_time).toLocaleString()
              //     : "-"
              // }
              value={formatDateTime(data.reach_time) || "-"}
            />
            <InfoRow
              label={t("departureTime")}
              // value={
              //   data.leave_time
              //     ? new Date(data.leave_time).toLocaleString()
              //     : "-"
              // }
              value={formatDateTime(data.leave_time) || "-"}
            />
          </div>
        </div>

        {/* Note */}
        <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-700">
          <div className="mb-2 flex items-center gap-2">
            <ClipboardDocumentListIcon className="h-5 w-5 text-primary-500" />
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("note")}
            </h4>
          </div>
          <p className="rounded-lg bg-slate-50 p-3 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {data.note || t("noNoteProvided")}
          </p>
        </div>

        {/* Authorization */}
        <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-700">
          <div className="mb-3 flex items-center gap-2">
            <UserCircleIcon className="h-5 w-5 text-primary-500" />
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("authorizationInfo")}
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InfoRow label={t("createdBy")} value={data.cr_by || "-"} />
            <InfoRow label={t("approvedBy")} value={data.app_by || "-"} />
            {/* <InfoRow
              label="Created At"
              value={
                data.created_at
                  ? new Date(data.created_at).toLocaleString()
                  : "-"
              }
            /> */}
          </div>
        </div>
      </div>
    </div>
  );
}
