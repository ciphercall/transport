import { useTranslation } from "react-i18next";

const valueOrDash = (value) =>
  value !== null && value !== undefined && value !== "" ? value : "-";

const normalizeKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replaceAll(" ", "_");

function InfoItem({ label, value, wide = false }) {
  return (
    <div
      className={`rounded-lg border border-slate-200/70 bg-slate-50/30 px-4 py-3 dark:border-slate-700/70 dark:bg-slate-900/10 ${wide ? "sm:col-span-2" : ""}`}
    >
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
        {valueOrDash(value)}
      </p>
    </div>
  );
}

export const SimpleView = ({ data }) => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "itemStocksPage",
  });
  if (!data) return null;

  const statusKey = normalizeKey(data.status);
  const usageKey = normalizeKey(data.usageType);
  const isActive = statusKey === "active";
  const createdAt = data.created_at
    ? new Date(String(data.created_at).replace(" ", "T"))
    : null;
  const formattedCreatedAt =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleString(i18n.language === "bn" ? "bn-BD" : "en-GB", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "-";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-transparent dark:border-slate-700/70">
      <div className="border-b border-slate-200/70 bg-gradient-to-r from-blue-50/40 to-cyan-50/30 px-5 py-5 dark:border-slate-700/70 dark:from-blue-500/5 dark:to-cyan-500/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {t("details")} #{data.id || "-"}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {valueOrDash(data.product?.productName)}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t(usageKey, { defaultValue: data.usageType || "-" })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              {t("quantity")}: {valueOrDash(data.qty)}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isActive
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
              }`}
            >
              {t(statusKey, { defaultValue: data.status || "-" })}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("stock_assignment")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem label={t("vehicle")} value={data.vehicle?.tVehicleNo} />
            <InfoItem label={t("company")} value={data.company?.nameEn} />
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("product_classification")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoItem label={t("category")} value={data.category?.name} />
            <InfoItem
              label={t("sub_category")}
              value={data.subCategory?.subCategoryName}
            />
            <InfoItem
              label={t("child_category")}
              value={data.childCategory?.childCategoryName}
            />
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("approval_information")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoItem label={t("created_by")} value={data.cr_by} />
            <InfoItem label={t("approved_by")} value={data.app_by} />
            <InfoItem label={t("created_at")} value={formattedCreatedAt} />
          </div>
        </section>
      </div>
    </div>
  );
};

export const Print = ({ data }) => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "itemStocksPage",
  });
  if (!data) return null;

  const translateValue = (value) =>
    t(normalizeKey(value), { defaultValue: value || "-" });
  const createdAt = data.created_at
    ? new Date(String(data.created_at).replace(" ", "T"))
    : null;
  const rows = [
    [t("product"), data.product?.productName],
    [t("usage_type"), translateValue(data.usageType)],
    [t("quantity"), data.qty],
    [t("status"), translateValue(data.status)],
    [t("vehicle"), data.vehicle?.tVehicleNo],
    [t("company"), data.company?.nameEn],
    [t("category"), data.category?.name],
    [t("sub_category"), data.subCategory?.subCategoryName],
    [t("child_category"), data.childCategory?.childCategoryName],
    [t("created_by"), data.cr_by],
    [t("approved_by"), data.app_by],
    [
      t("created_at"),
      createdAt && !Number.isNaN(createdAt.getTime())
        ? createdAt.toLocaleString(i18n.language === "bn" ? "bn-BD" : "en-GB")
        : "-",
    ],
  ];

  return (
    <div className="text-black bg-white text-[13px]">
      <div className="mb-5 border-b pb-3 text-center">
        <h1 className="text-xl font-bold uppercase">{t("details")}</h1>
        <p className="mt-1 font-semibold">
          {valueOrDash(data.product?.productName)}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-x-8 gap-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b pb-1">
            <span className="font-medium text-gray-600">{label}</span>
            <span className="text-right text-gray-900">
              {valueOrDash(value)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-16 flex justify-between text-xs">
        <div className="text-center">
          <div className="bg-black mb-2 h-px w-40" />
          <p>{t("authorized_signature")}</p>
        </div>
        <div className="text-center">
          <div className="bg-black mb-2 h-px w-40" />
          <p>{t("date")}</p>
        </div>
      </div>
    </div>
  );
};
