import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

const valueOrDash = (value) =>
  value !== null && value !== undefined && value !== "" ? value : "-";

const formatDate = (value, language) => {
  if (!value) return "-";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB");
};

const getStatus = (t, status) =>
  t(
    status?.toLowerCase() === "active"
      ? "workshopPage.active"
      : "workshopPage.inactive",
  );

function DetailItem({ label, value, wide = false }) {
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
  const { t, i18n } = useTranslation();
  if (!data) return null;
  const isActive = data.status?.toLowerCase() === "active";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-transparent dark:border-slate-700/70">
      <div className="border-b border-slate-200/70 bg-gradient-to-r from-blue-50/40 to-cyan-50/30 px-5 py-5 dark:border-slate-700/70 dark:from-blue-500/5 dark:to-cyan-500/5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {t("workshopPage.details")}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {valueOrDash(data.workshop_name)}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {valueOrDash(data.workshop_type)}
            </p>
          </div>
          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}
          >
            {getStatus(t, data.status)}
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("workshopPage.organization")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              label={t("workshopPage.company")}
              value={data.company?.nameEn}
            />
            <DetailItem
              label={t("workshopPage.sector")}
              // `Name (code)` — sectorCode is read-only (HRM sync).
              value={sectorLabel(data.sector)}
            />
            <DetailItem
              label={t("workshopPage.supplier")}
              value={data.partner?.tradeName}
            />
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("workshopPage.location")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailItem
              label={t("workshopPage.address")}
              value={data.address}
              wide
            />
            <DetailItem
              label={t("workshopPage.division")}
              value={data.division_name}
            />
            <DetailItem
              label={t("workshopPage.district")}
              value={data.district_name}
            />
            <DetailItem
              label={t("workshopPage.thana")}
              value={data.thana_name}
            />
            <DetailItem
              label={t("workshopPage.coordinates")}
              value={
                data.latitude || data.longitude
                  ? `${valueOrDash(data.latitude)}, ${valueOrDash(data.longitude)}`
                  : "-"
              }
            />
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("workshopPage.contact")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <DetailItem
              label={t("workshopPage.contact_person")}
              value={data.contact_person}
            />
            <DetailItem
              label={t("workshopPage.contact_phone")}
              value={data.contact_phone}
            />
            <DetailItem
              label={t("workshopPage.contact_email")}
              value={data.contact_email}
            />
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <DetailItem label={t("workshopPage.note")} value={data.note} />
          <div className="rounded-lg border border-slate-200/70 px-4 py-3 dark:border-slate-700/70">
            <dl className="space-y-2 text-xs">
              {[
                [t("workshopPage.created_by"), data.cr_by],
                [t("workshopPage.approved_by"), data.app_by],
                [
                  t("workshopPage.created_at"),
                  formatDate(data.created_at || data.createdAt, i18n.language),
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200">
                    {valueOrDash(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
};

export const Print = ({ data }) => {
  const { t, i18n } = useTranslation();
  if (!data) return null;
  const rows = [
    [t("workshopPage.workshop_name"), data.workshop_name],
    [t("workshopPage.workshop_type"), data.workshop_type],
    [t("workshopPage.status"), getStatus(t, data.status)],
    [t("workshopPage.company"), data.company?.nameEn],
    [t("workshopPage.sector"), sectorLabel(data.sector)],
    [t("workshopPage.supplier"), data.partner?.tradeName],
    [t("workshopPage.address"), data.address],
    [t("workshopPage.division"), data.division_name],
    [t("workshopPage.district"), data.district_name],
    [t("workshopPage.thana"), data.thana_name],
    [t("workshopPage.contact_person"), data.contact_person],
    [t("workshopPage.contact_phone"), data.contact_phone],
    [t("workshopPage.contact_email"), data.contact_email],
    [t("workshopPage.latitude"), data.latitude],
    [t("workshopPage.longitude"), data.longitude],
    [t("workshopPage.note"), data.note],
    [t("workshopPage.created_by"), data.cr_by],
    [t("workshopPage.approved_by"), data.app_by],
    [
      t("workshopPage.created_at"),
      formatDate(data.created_at || data.createdAt, i18n.language),
    ],
  ];

  return (
    <div className="text-black bg-white text-[13px]">
      <div className="mb-5 border-b pb-3 text-center">
        <h1 className="text-xl font-bold uppercase">
          {t("workshopPage.details")}
        </h1>
        <p className="mt-1 font-semibold">{valueOrDash(data.workshop_name)}</p>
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
          <p>{t("workshopPage.authorized_signature")}</p>
        </div>
        <div className="text-center">
          <div className="bg-black mb-2 h-px w-40" />
          <p>{t("workshopPage.date")}</p>
        </div>
      </div>
    </div>
  );
};
