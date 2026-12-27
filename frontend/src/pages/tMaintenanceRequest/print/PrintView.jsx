import { useTranslation } from "react-i18next";

const formatDate = (value, language) => {
  if (!value) return "-";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB");
};

const translatedValue = (t, value) =>
  t(`maintenanceRequest.${String(value || "").toLowerCase()}`, {
    defaultValue: value || "-",
  });

export const SimpleView = ({ data = {} }) => {
  const { t, i18n } = useTranslation();
  console.log("data", data);

  const {
    id,
    vehicle,
    employee,
    workshop,
    request_date,
    issueType,
    description,
    priority,
    status,
    requested_parts,
    estimated_cost,
    approval_note,
    cr_by,
    app_by,
    created_at,
    maintenanceOdometer,
  } = data;

  const formatCurrency = (amount) => {
    if (!amount) return "-";

    return (
      "৳ " +
      Number(amount).toLocaleString(
        i18n.language === "bn" ? "bn-BD" : "en-BD",
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        },
      )
    );
  };

  const badgeClass = {
    valid: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    rejected: "bg-red-100 text-red-700",
    medium: "bg-orange-100 text-orange-700",
    high: "bg-red-100 text-red-700",
    low: "bg-green-100 text-green-700",
  };

  const issueTypeText = Array.isArray(issueType)
    ? issueType
        .map((it) => `${it.name}${it.code ? ` (${it.code})` : ""}`)
        .join(", ")
    : issueType?.name
      ? `${issueType.name}${issueType.code ? ` (${issueType.code})` : ""}`
      : "-";

  const infoItems = [
    [t("maintenanceRequest.vehicle"), vehicle?.tVehicleNo],
    [
      t("maintenanceRequest.request_date"),
      formatDate(request_date, i18n.language),
    ],
    [t("maintenanceRequest.issue_type"), issueTypeText],
    [t("maintenanceRequest.workshop"), workshop?.workshop_name],
    [t("maintenanceRequest.employee"), employee?.employeeName],
    [t("maintenanceRequest.odometer"), maintenanceOdometer],
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-transparent shadow-sm dark:border-slate-700/70">
      <div className="border-b border-slate-200 bg-gradient-to-r from-blue-50/40 to-cyan-50/30 px-5 py-5 dark:border-slate-700 dark:from-blue-500/5 dark:to-cyan-500/5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {t("maintenanceRequest.request_no")} #{id || "-"}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              {t("maintenanceRequest.request_details")}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {vehicle?.tVehicleNo || "-"} ·{" "}
              {formatDate(request_date, i18n.language)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeClass[priority] || "bg-slate-100 text-slate-700"}`}
            >
              {t("maintenanceRequest.priority")}: {translatedValue(t, priority)}
            </span>
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeClass[status] || "bg-slate-100 text-slate-700"}`}
            >
              {t("maintenanceRequest.status")}: {translatedValue(t, status)}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
          <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("maintenanceRequest.request_information")}
            </h3>
            <dl className="grid overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 sm:grid-cols-2">
              {infoItems.map(([label, value]) => (
                <div
                  key={label}
                  className="border-b border-slate-200 px-4 py-3 last:border-b-0 dark:border-slate-700 sm:odd:border-r"
                >
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    {label}
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                    {value || "-"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <aside className="space-y-4">
            <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/5">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {t("maintenanceRequest.estimated_cost")}
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-800 dark:text-emerald-200">
                {formatCurrency(estimated_cost)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
              <dl className="space-y-3 text-sm">
                {[
                  [t("maintenanceRequest.created_by"), cr_by],
                  [t("maintenanceRequest.approved_by"), app_by],
                  [t("maintenanceRequest.created_at"), created_at],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">
                      {label}
                    </dt>
                    <dd className="text-right font-medium text-slate-800 dark:text-slate-200">
                      {value || "-"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t("maintenanceRequest.description")}
          </h3>
          <div className="min-h-20 rounded-lg border border-slate-200 bg-slate-50/40 p-4 text-sm leading-6 text-slate-700 dark:border-slate-700 dark:bg-slate-900/20 dark:text-slate-300">
            {description || "-"}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t("maintenanceRequest.requested_parts")}
            </h3>
            <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
              {t("maintenanceRequest.total")}: {requested_parts?.length || 0}
            </span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-slate-50/40 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/20 dark:text-slate-400">
                <tr>
                  <th className="w-16 px-4 py-3">#</th>
                  <th className="px-4 py-3">
                    {t("maintenanceRequest.part_name")}
                  </th>
                  <th className="px-4 py-3 text-right">
                    {t("maintenanceRequest.quantity")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {requested_parts?.length > 0 ? (
                  requested_parts.map((part, index) => (
                    <tr
                      key={part?.partId || index}
                      className="text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/30"
                    >
                      <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                      <td className="px-4 py-3 font-medium">
                        {part?.name || "-"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {part?.qty || 0}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      {t("maintenanceRequest.no_requested_parts")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t("maintenanceRequest.approval_note")}
          </h3>
          <div className="min-h-16 rounded-lg border border-amber-200/70 bg-amber-50/35 p-4 text-sm leading-6 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200">
            {approval_note || "-"}
          </div>
        </section>
      </div>
    </div>
  );
};

export const Print = ({ data = {} }) => {
  const { t, i18n } = useTranslation();
  const {
    id,
    vehicle,
    employee,
    workshop,
    request_date,
    issueType,
    description,
    priority,
    status,
    requested_parts,
    estimated_cost,
    approval_note,
    created_at,
    cr_by,
    app_by,
  } = data;

  const formatCurrency = (amount) => {
    if (!amount) return "-";

    return (
      "৳ " +
      Number(amount).toLocaleString(
        i18n.language === "bn" ? "bn-BD" : "en-BD",
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        },
      )
    );
  };

  const issueTypeText = Array.isArray(issueType)
    ? issueType
        .map((it) => `${it.name}${it.code ? ` (${it.code})` : ""}`)
        .join(", ")
    : issueType?.name
      ? `${issueType.name}${issueType.code ? ` (${issueType.code})` : ""}`
      : "-";

  return (
    <div className="text-black bg-white p-6 text-sm print:p-0">
      {/* Header */}
      <div className="border-black mb-6 border-b-2 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold uppercase">
              {t("maintenanceRequest.maintenance_request")}
            </h1>

            <p className="mt-1 text-xs">
              {t("maintenanceRequest.request_no")}: #{id || "-"}
            </p>
          </div>

          <div className="text-right text-xs">
            <p>
              <strong>{t("maintenanceRequest.request_date")}:</strong>{" "}
              {formatDate(request_date, i18n.language)}
            </p>

            <p>
              <strong>{t("maintenanceRequest.created_at")}:</strong>{" "}
              {created_at || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Information */}
      <div className="mb-6 grid grid-cols-2 gap-x-10 gap-y-3">
        <p>
          <strong>{t("maintenanceRequest.vehicle")}:</strong>{" "}
          {vehicle?.tVehicleNo || "-"}
        </p>

        <p>
          {/* <strong>Issue Type:</strong> {issueType?.name || "-"} */}
          <strong>{t("maintenanceRequest.issue_type")}:</strong> {issueTypeText}
        </p>

        <p>
          <strong>{t("maintenanceRequest.employee")}:</strong>{" "}
          {employee?.employeeName || "-"}
        </p>

        <p>
          <strong>{t("maintenanceRequest.workshop")}:</strong>{" "}
          {workshop?.workshop_name || "-"}
        </p>

        <p>
          <strong>{t("maintenanceRequest.priority")}:</strong>{" "}
          <span className="capitalize">{translatedValue(t, priority)}</span>
        </p>

        <p>
          <strong>{t("maintenanceRequest.status")}:</strong>{" "}
          <span className="capitalize">{translatedValue(t, status)}</span>
        </p>

        <p>
          <strong>{t("maintenanceRequest.created_by")}:</strong> {cr_by || "-"}
        </p>

        <p>
          <strong>{t("maintenanceRequest.approved_by")}:</strong>{" "}
          {app_by || "-"}
        </p>

        <p>
          <strong>{t("maintenanceRequest.estimated_cost")}:</strong>{" "}
          {formatCurrency(estimated_cost)}
        </p>
      </div>

      {/* Description */}
      <div className="mb-6">
        <p className="mb-2 font-semibold uppercase">
          {t("maintenanceRequest.description")}
        </p>

        <div className="border-black min-h-[80px] border p-3 leading-relaxed">
          {description || "-"}
        </div>
      </div>

      {/* Requested Parts */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-semibold uppercase">
            {t("maintenanceRequest.requested_parts")}
          </p>

          <p className="text-xs">
            {t("maintenanceRequest.total")}: {requested_parts?.length || 0}
          </p>
        </div>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border-black border p-2 text-center">#</th>

              <th className="border-black border p-2 text-left">
                {t("maintenanceRequest.part_name")}
              </th>

              <th className="border-black border p-2 text-center">
                {t("maintenanceRequest.part_id")}
              </th>

              <th className="border-black border p-2 text-right">
                {t("maintenanceRequest.quantity_short")}
              </th>
            </tr>
          </thead>

          <tbody>
            {requested_parts?.length > 0 ? (
              requested_parts.map((part, index) => (
                <tr key={index}>
                  <td className="border-black border p-2 text-center">
                    {index + 1}
                  </td>

                  <td className="border-black border p-2">
                    {part?.name || "-"}
                  </td>

                  <td className="border-black border p-2 text-center">
                    {part?.partId || "-"}
                  </td>

                  <td className="border-black border p-2 text-right">
                    {part?.qty || 0}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="border-black border p-4 text-center">
                  {t("maintenanceRequest.no_requested_parts")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Approval Note */}
      <div className="mb-14">
        <p className="mb-2 font-semibold uppercase">
          {t("maintenanceRequest.approval_note")}
        </p>

        <div className="border-black min-h-[70px] border p-3 leading-relaxed">
          {approval_note || "-"}
        </div>
      </div>

      {/* Signature */}
      <div className="mt-20 grid grid-cols-2 gap-10 text-xs">
        <div className="text-center">
          <div className="border-black border-t pt-1">
            {t("maintenanceRequest.authorized_signature")}
          </div>
        </div>

        <div className="text-center">
          <div className="border-black border-t pt-1">
            {t("maintenanceRequest.date_signature")}
          </div>
        </div>
      </div>
    </div>
  );
};
