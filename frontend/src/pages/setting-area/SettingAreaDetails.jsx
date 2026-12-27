import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import SettingAreaService from "@/services/SettingAreaService";
import Button from "@/components/ui/Button";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  BuildingOffice2Icon,
  MapPinIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { sectorLabel } from "@/services/SectorService";

const svc = new SettingAreaService();

export default function SettingAreaDetails() {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  // Auto Sidebar Collapsed
  const dispatch = useDispatch();

  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await svc.getOne(id);
        console.log("Area Details:", res);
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
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  if (loading)
    return (
      <div className="p-10 text-center text-gray-500 dark:text-gray-300">
        {t("loadingDetails")}
      </div>
    );

  if (!data)
    return (
      <div className="p-10 text-center text-gray-500 dark:text-gray-300">
        {t("noDataFound")}
      </div>
    );

  const InfoRow = ({ label, value }) => (
    <div className="grid grid-cols-2 gap-2 border-b border-slate-200 py-2 text-sm dark:border-slate-700">
      <span className="font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span className="text-slate-900 dark:text-slate-100">{value || "-"}</span>
    </div>
  );

  return (
    <div className="p-6">
      {/* ---------- Header ---------- */}
      <div className="mb-6 flex items-center justify-between">
        <h4 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          🏷️ {t("tripAreaDetails")}
        </h4>
        <Link to="/setting-areas">
          <Button icon="heroicons:arrow-left" className="btn-sm bg-primary-500">
            {t("back")}
          </Button>
        </Link>
      </div>

      {/* ---------- Content ---------- */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* ---------- Left: General Info ---------- */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {/* Title */}
          <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-700">
            <BuildingOffice2Icon className="h-6 w-6 text-primary-500" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("generalInformation")}
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
            <div>
              <InfoRow
                label={t("company")}
                value={
                  (isBangla ? data.company?.nameBn : data.company?.nameEn) ||
                  data.company?.nameEn
                }
              />
              {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
              <InfoRow label={t("sector")} value={sectorLabel(data.sector)} />
              <InfoRow
                label={t("areaType")}
                value={t(data.type, { defaultValue: data.type })}
              />
              <InfoRow
                label={t("status")}
                value={t(data.status, { defaultValue: data.status })}
              />
            </div>
            <div>
              <InfoRow label={t("areaNameEnglish")} value={data.area_name_en} />
              <InfoRow label={t("areaNameBangla")} value={data.area_name_bn} />
              <InfoRow label={t("address")} value={data.address} />
            </div>
          </div>

          {/* Authorization */}
          <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-700/30">
            <div className="mb-2 flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <UserCircleIcon className="h-5 w-5 text-primary-500" />
              <h6 className="font-semibold">{t("authorizationDetails")}</h6>
            </div>
            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <InfoRow label={t("createdBy")} value={data.cr_by} />
              <InfoRow label={t("approvedBy")} value={data.app_by} />
              {/* <InfoRow label="Created At" value={data.created_at} /> */}
            </div>
          </div>
        </div>

        {/* ---------- Right: Geo Location ---------- */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-700">
            <MapPinIcon className="h-6 w-6 text-primary-500" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("geoLocation")}
            </h3>
          </div>

          <InfoRow label={t("division")} value={data.division?.name} />
          <InfoRow label={t("district")} value={data.district?.name} />
          <InfoRow label={t("upazila")} value={data.upazila?.name} />
          <InfoRow label={t("latitude")} value={data.latitude} />
          <InfoRow label={t("longitude")} value={data.longitude} />

          {/*small static map preview */}
          {data.latitude && data.longitude && (
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
              <img
                src={`https://maps.googleapis.com/maps/api/staticmap?center=${data.latitude},${data.longitude}&zoom=12&size=400x200&markers=color:red%7C${data.latitude},${data.longitude}&key=YOUR_API_KEY`}
                alt={t("map")}
                className="h-48 w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
