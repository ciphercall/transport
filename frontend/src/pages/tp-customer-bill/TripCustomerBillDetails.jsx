import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import TripCustomerBillService from "@/services/TripCustomerBillService";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import {
  ClipboardDocumentListIcon,
  CurrencyDollarIcon,
  CalendarDaysIcon,
  UserCircleIcon,
  DocumentTextIcon,
  TruckIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/solid";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import Print from "@/pages/tp-customer-bill/Print.jsx";
import { useTranslation } from "react-i18next";

export default function TripCustomerBillDetails() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage?.startsWith("bn") ? "bn-BD" : "en-US";
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const svc = new TripCustomerBillService();

  useEffect(() => {
    (async () => {
      try {
        const res = await svc.getOne(id);
        setData(res);
      } catch (err) {
        console.error("❌ Failed to load details:", err);
        toast.error(t("tripCustomerBills.details_load_error"));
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
        {t("tripCustomerBills.loading_details")}
      </div>
    );
  if (!data)
    return (
      <div className="p-10 text-center text-slate-400 dark:text-slate-300">
        {t("tripCustomerBills.no_data")}
      </div>
    );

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
            {t("tripCustomerBills.details_title")}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t("tripCustomerBills.details_subtitle")}
          </p>
        </div>
        <Link to="/trip-customer-bills">
          <Button
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500 text-white hover:bg-primary-600"
          >
            {t("tripCustomerBills.back")}
          </Button>
        </Link>
      </div>

      {/* Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
        {/* Header Strip */}
        <div className="flex items-center justify-between bg-gradient-to-r from-primary-600 to-primary-400 px-6 py-3 text-white">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <DocumentTextIcon className="h-5 w-5" /> {t("tripCustomerBills.bill_information")}
          </h3>
          {data.status === "approved" || data.status === "active" ? (
            <span className="flex items-center gap-1 rounded-lg bg-green-500/30 px-3 py-1 text-sm font-semibold text-green-100">
              <CheckCircleIcon className="h-4 w-4" /> {t(`tripCustomerBills.${data.status?.toLowerCase()}`, { defaultValue: data.status })}
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-lg bg-yellow-500/30 px-3 py-1 text-sm font-semibold text-yellow-100">
              <ExclamationCircleIcon className="h-4 w-4" /> {t(`tripCustomerBills.${data.status?.toLowerCase()}`, { defaultValue: data.status })}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 xl:grid-cols-3">
          {/* Trip & Customer */}
          <div className="space-y-2">
            <InfoRow label={t("tripCustomerBills.trip")} value={data.trip?.tripTitle} />
            <InfoRow label={t("tripCustomerBills.trip_code")} value={data.trip?.trip_code} />
            <InfoRow label={t("tripCustomerBills.customer")} value={data.customer?.tradeName} />
            {/* <InfoRow label="Dealer Code" value={data.customer?.dealerCode} /> */}
          </div>

          {/* Head & Date */}
          <div className="space-y-2">
            <InfoRow
              label={t("tripCustomerBills.ledger_head")}
              value={data.accountLedgerName?.name || data.head?.name || data.head_id}
            />
            <InfoRow label={t("tripCustomerBills.bill_date")} value={data.date ? new Date(String(data.date).replace(" ", "T")).toLocaleDateString(locale) : "-"} />
          </div>

          {/* Amount & Status */}
          <div className="space-y-2">
            <InfoRow
              label={t("tripCustomerBills.amount")}
              value={
                data.amount
                  ? `${parseFloat(data.amount).toLocaleString(locale)} ৳`
                  : "-"
              }
            />
            <InfoRow label={t("tripCustomerBills.voucher_number")} value={data.voucher_number} />

            {/* <InfoRow label="Status" value={data.status} /> */}
          </div>
        </div>

        {/* Note Section */}
        <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-700">
          <div className="mb-2 flex items-center gap-2">
            <ClipboardDocumentListIcon className="h-5 w-5 text-primary-500" />
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("tripCustomerBills.note")}
            </h4>
          </div>
          <p className="rounded-lg bg-slate-50 p-3 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {data.note || t("tripCustomerBills.no_note")}
          </p>
        </div>

        {/* Audit Info */}
        <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-700">
          <div className="mb-3 flex items-center gap-2">
            <UserCircleIcon className="h-5 w-5 text-primary-500" />
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("tripCustomerBills.authorization_info")}
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <InfoRow label={t("tripCustomerBills.created_by")} value={data.cr_by || "-"} />
            <InfoRow label={t("tripCustomerBills.approved_by")} value={data.app_by || "-"} />
            <InfoRow
              label={t("tripCustomerBills.created_at")}
              value={
                data.created_at
                  ? new Date(data.created_at).toLocaleString(locale)
                  : "-"
              }
            />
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
