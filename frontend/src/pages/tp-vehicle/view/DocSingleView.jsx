import { useTranslation } from "react-i18next";

const valueOrDash = (value) =>
  value !== null && value !== undefined && value !== "" ? value : "-";

function InfoItem({ label, value, wide = false }) {
  return (
    <div
      className={`rounded-lg border border-slate-200/70 bg-slate-50/30 px-4 py-3 dark:border-slate-700/70 dark:bg-slate-900/10 ${wide ? "sm:col-span-2" : ""}`}
    >
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <div className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
        {valueOrDash(value)}
      </div>
    </div>
  );
}

export default function DocSingleView({ data }) {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "vehicleDocumentsPage",
  });

  if (!data) {
    return <div className="p-6 text-center text-slate-500">{t("no_data")}</div>;
  }

  const formatDate = (value, includeTime = false) => {
    if (!value) return "-";
    const date = new Date(String(value).replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return "-";
    const locale = i18n.language === "bn" ? "bn-BD" : "en-GB";
    return includeTime
      ? date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })
      : date.toLocaleDateString(locale, { dateStyle: "medium" });
  };

  const getFileUrl = (fileUrl) => {
    if (!fileUrl) return "";
    const backendUrl = import.meta.env.VITE_BACKEND_URL || "";
    if (!backendUrl) {
      // An empty VITE_BACKEND_URL used to silently produce a relative
      // /storage path that 404'd and surfaced as a CORS error.
      console.warn("[DocSingleView] VITE_BACKEND_URL is not set; file URLs may not resolve.");
    }
    if (fileUrl.startsWith("http")) {
      let url = fileUrl;
      for (const origin of [
        "http://localhost:5173",
        "http://transport.ciphercall.dev:8008",
        "https://transport.ciphercall.dev",
      ]) {
        url = url.replace(origin, backendUrl);
      }
      return url;
    }
    return `${backendUrl}${fileUrl}`;
  };

  const statusKey = String(data.status || "unknown").toLowerCase();
  const isValid = statusKey === "valid";
  const typeKey = String(data.type || "")
    .toLowerCase()
    .replaceAll(" ", "_");

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-transparent dark:border-slate-700/70">
      <div className="border-b border-slate-200/70 bg-gradient-to-r from-blue-50/40 to-cyan-50/30 px-5 py-5 dark:border-slate-700/70 dark:from-blue-500/5 dark:to-cyan-500/5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {t("document_details")} #{data.id || "-"}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {t(typeKey, { defaultValue: data.type || t("other") })}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t("document_no")}: {valueOrDash(data.docNo)}
            </p>
          </div>
          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
              isValid
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                : statusKey === "expired"
                  ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
            }`}
          >
            {t(statusKey, { defaultValue: data.status || "-" })}
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("vehicle_information")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem label={t("vehicle_no")} value={data.vehicleNo} />
            <InfoItem label={t("number_plate")} value={data.numberPlate} />
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("document_timeline")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoItem
              label={t("issue_date")}
              value={formatDate(data.issueDate)}
            />
            <InfoItem
              label={t("expiry_date")}
              value={formatDate(data.expiryDate)}
            />
            <InfoItem
              label={t("reminder_days")}
              value={
                data.reminderDaysBefore !== null &&
                data.reminderDaysBefore !== undefined
                  ? `${data.reminderDaysBefore} ${t("days")}`
                  : "-"
              }
            />
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <InfoItem label={t("reference")} value={data.reference} />
          <InfoItem label={t("notes")} value={data.notes} />
        </section>

        <section className="flex flex-col gap-4 rounded-lg border border-slate-200/70 p-4 dark:border-slate-700/70 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t("document_file")}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {data.file_url ? t("file_available") : t("no_file")}
            </p>
          </div>
          {data.file_url && (
            <a
              href={getFileUrl(data.file_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              {t("show_file")}
            </a>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("record_information")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem
              label={t("created_at")}
              value={formatDate(data.created_at, true)}
            />
            <InfoItem
              label={t("updated_at")}
              value={formatDate(data.updated_at, true)}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
