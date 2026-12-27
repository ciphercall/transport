import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import {
  TruckIcon,
  UserCircleIcon,
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/solid";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import Print from "@/pages/trip-suspanse-issue/Print.jsx";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function TripSuspenseIssueDetails() {
  const { t, i18n } = useTranslation();
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const svc = new TripSuspenseIssueService();

  useEffect(() => {
    (async () => {
      try {
        const res = await svc.getOne(id);
        setData(res?.data || res);
      } catch (err) {
        console.error("❌ Failed to load details:", err);
        toast.error(t("tripSuspenseIssues.details_load_failed"));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);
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
        {t("tripSuspenseIssues.loading_details")}
      </div>
    );
  if (!data)
    return (
      <div className="p-10 text-center text-slate-400 dark:text-slate-300">
        {t("tripSuspenseIssues.no_data_found")}
      </div>
    );

  // Reusable Info Row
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
            {t("tripSuspenseIssues.details_title")}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t("tripSuspenseIssues.details_subtitle")}
          </p>
        </div>
        <Link to="/trip-suspense-issues">
          <Button
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500 text-white hover:bg-primary-600"
          >
            {t("tripSuspenseIssues.back")}
          </Button>
        </Link>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
        {/* Top Bar */}
        <div className="flex items-center justify-between bg-gradient-to-r from-primary-600 to-primary-400 px-6 py-3 text-white">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <TruckIcon className="h-5 w-5" /> {t("tripSuspenseIssues.trip_vehicle_info")}
          </h3>
          <span className="text-sm font-semibold">
            {data.status === "approved" ? (
              <span className="flex items-center gap-1 rounded-lg bg-green-500/20 px-3 py-1 text-green-100">
                <CheckCircleIcon className="h-4 w-4" /> {t("tripSuspenseIssues.approved")}
              </span>
            ) : data.status === "declined" ? (
              <span className="flex items-center gap-1 rounded-lg bg-red-500/20 px-3 py-1 text-red-100">
                <XCircleIcon className="h-4 w-4" /> {t("tripSuspenseIssues.declined")}
              </span>
            ) : (
              <span className="rounded-lg bg-yellow-500/20 px-3 py-1 text-yellow-100">
                {t("tripSuspenseIssues.pending")}
              </span>
            )}
          </span>
        </div>

        {/* Trip Info */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-2">
            <InfoRow label={t("tripSuspenseIssues.trip")} value={data.trip?.tripTitle} />
            <InfoRow label={t("tripSuspenseIssues.trip_code")} value={data.trip?.trip_code} />
            <InfoRow label={t("tripSuspenseIssues.driver")} value={data.employee?.employeeName} />
            <InfoRow label={t("tripSuspenseIssues.vehicle")} value={data.vehicle?.tVehicleNo} />
          </div>

          <div className="space-y-2">
            <InfoRow label={t("tripSuspenseIssues.voucher_no")} value={data.voucher_number} />
            <InfoRow
              label={t("tripSuspenseIssues.issue_date")}
              // value={
              //   data.issue_date
              //     ? new Date(data.issue_date).toLocaleDateString()
              //     : "-"
              // }
              value={formatDate(data.issue_date) || "-"}
            />
            <InfoRow
              label={t("tripSuspenseIssues.advance_amount")}
              value={
                data.advance_amount
                  ? parseFloat(data.advance_amount).toLocaleString(i18n.language === "bn" ? "bn-BD" : "en-BD", {
                      style: "currency",
                      currency: "BDT",
                      minimumFractionDigits: 2,
                    })
                  : "৳ 0.00"
              }
            />
          </div>

          <div className="space-y-2">
            <InfoRow
              label={t("tripSuspenseIssues.payment_method")}
              value={t(`tripSuspenseIssues.${data.payment_method?.toLowerCase().replaceAll(" ", "_")}`, { defaultValue: data.payment_method })}
            />
            <InfoRow label={t("tripSuspenseIssues.payment_head")} value={data.bank?.name} />
          </div>
        </div>

        {/* Purpose Section */}
        <div className="border-t border-slate-100 px-6 py-5 dark:border-slate-700">
          <div className="mb-2 flex items-center gap-2">
            <ClipboardDocumentListIcon className="h-5 w-5 text-primary-500" />
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("tripSuspenseIssues.purpose")}
            </h4>
          </div>
          <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {data.purpose
              ? t(`tripSuspenseIssues.${data.purpose.trim().toLowerCase().replaceAll(" ", "_")}`, { defaultValue: data.purpose })
              : t("tripSuspenseIssues.no_purpose")}
          </p>
        </div>

        {/* Authorization Info */}
        <div className="border-t border-slate-100 px-6 py-5 dark:border-slate-700">
          <div className="mb-3 flex items-center gap-2">
            <UserCircleIcon className="h-5 w-5 text-primary-500" />
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("tripSuspenseIssues.authorization_info")}
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InfoRow label={t("tripSuspenseIssues.created_by")} value={data.cr_by || "-"} />
            <InfoRow label={t("tripSuspenseIssues.approved_by")} value={data.app_by || "-"} />
          </div>
        </div>
      </div>

      <div className="pr-4 pt-6">
        <ViewPrint>
          <Print data={data} />
        </ViewPrint>
      </div>
    </div>
  );
}
