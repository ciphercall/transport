import { useState } from "react";
import { useTranslation } from "react-i18next";

const STATUS_BADGE = {
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  open:      "bg-amber-100   text-amber-700   dark:bg-amber-900/30   dark:text-amber-400",
  billed:    "bg-blue-100    text-blue-700    dark:bg-blue-900/30    dark:text-blue-400",
  cancelled: "bg-red-100     text-red-700     dark:bg-red-900/30     dark:text-red-400",
};

const PRIORITY_BADGE = {
  low:      "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
  medium:   "bg-amber-100  text-amber-700  dark:bg-amber-900/30  dark:text-amber-400",
  high:     "bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400",
  critical: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

export default function MaintenanceJobTable({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "maintenanceDashboard" });
  const [search, setSearch] = useState("");
  const [page,   setPage]   = useState(1);
  const PER_PAGE = 10;

  const filtered = data.filter((j) =>
    j.vehicleNo?.toLowerCase().includes(search.toLowerCase()) ||
    j.jobNo?.toLowerCase().includes(search.toLowerCase()) ||
    j.workshopName?.toLowerCase().includes(search.toLowerCase()) ||
    j.issueTypeName?.toLowerCase().includes(search.toLowerCase()) ||
    j.mechanicName?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      {/* Header */}
      <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
          📋 {t("maintenanceJobs")}
          <span className="ml-2 text-xs font-normal text-gray-400">({filtered.length})</span>
        </h2>
        <input
          type="text"
          placeholder={t("searchPlaceholder")}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm outline-none hover:border-green-500 focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 sm:w-60"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-[800px] w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800">
            <tr>
              {["#",t("jobNo"),t("vehicle"),t("date"),t("workshop"),t("issueType"),t("mechanic"),t("priority"),t("partsCost"),t("laborCost"),t("total"),t("status")].map(h => (
                <th key={h} className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={12} className="py-10 text-center text-sm text-gray-400">{t("loading")}</td></tr>
            ) : paginated.length === 0 ? (
              <tr><td colSpan={12} className="py-10 text-center text-sm text-gray-400">{t("noJobs")}</td></tr>
            ) : paginated.map((j, i) => (
              <tr key={j.jobId} className="border-t border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700/60 dark:hover:bg-gray-800/50">
                <td className="px-3 py-2 text-xs text-gray-400">{(page - 1) * PER_PAGE + i + 1}</td>

                {/* Job No */}
                <td className="px-3 py-2">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{j.jobNo}</p>
                  {j.jobTitle && <p className="text-[10px] text-gray-400 truncate max-w-[90px]" title={j.jobTitle}>{j.jobTitle}</p>}
                </td>

                {/* Vehicle */}
                <td className="px-3 py-2 text-xs font-medium text-gray-800 dark:text-gray-100">{j.vehicleNo}</td>

                {/* Date */}
                <td className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{j.jobDate}</td>

                {/* Workshop */}
                <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300 max-w-[100px] truncate" title={j.workshopName}>{j.workshopName}</td>

                {/* Issue type */}
                <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300 max-w-[100px] truncate" title={j.issueTypeName}>{j.issueTypeName}</td>

                {/* Mechanic */}
                <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300 max-w-[110px] truncate"
                  title={j.mechanicName}>{j.mechanicName?.replace(/\s*\(.*?\)/, "")}</td>

                {/* Priority */}
                <td className="px-3 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${PRIORITY_BADGE[j.requestPriority] ?? PRIORITY_BADGE.low}`}>
                    {t(`priorities.${j.requestPriority}`, { defaultValue: j.requestPriority })}
                  </span>
                </td>

                {/* Parts */}
                <td className="px-3 py-2 text-right text-xs text-violet-600 dark:text-violet-400">
                  ৳ {Number(j.partsCost).toLocaleString("en-BD")}
                </td>

                {/* Labor */}
                <td className="px-3 py-2 text-right text-xs text-orange-600 dark:text-orange-400">
                  ৳ {Number(j.laborCost).toLocaleString("en-BD")}
                </td>

                {/* Total */}
                <td className="px-3 py-2 text-right text-xs font-bold text-gray-800 dark:text-gray-100">
                  ৳ {Number(j.grandTotal).toLocaleString("en-BD")}
                </td>

                {/* Status */}
                <td className="px-3 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_BADGE[j.status] ?? STATUS_BADGE.open}`}>
                    {t(`statuses.${j.status}`, { defaultValue: j.status })}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-gray-500">{t("pageOf", { page, totalPages, count: filtered.length })}</span>
          <div className="flex flex-wrap gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="rounded border border-gray-200 px-2 py-1 text-xs disabled:opacity-40 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800">← {t("prev")}</button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pg = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button key={pg} onClick={() => setPage(pg)}
                  className={`rounded border px-2 py-1 text-xs ${pg === page ? "border-green-500 bg-green-500 text-white" : "border-gray-200 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"}`}>
                  {pg}
                </button>
              );
            })}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="rounded border border-gray-200 px-2 py-1 text-xs disabled:opacity-40 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800">{t("next")} →</button>
          </div>
        </div>
      )}
    </div>
  );
}
