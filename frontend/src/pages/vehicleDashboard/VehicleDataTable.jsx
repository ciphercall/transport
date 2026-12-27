import { useState } from "react";
import { useTranslation } from "react-i18next";

const STATUS_BADGE = {
  active:
    "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
  inactive:
    "bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400",
  idle: "bg-amber-100  text-amber-700  dark:bg-amber-900/30  dark:text-amber-400",
};

const PL_BADGE = (v) =>
  v > 0
    ? "text-green-600 dark:text-green-400"
    : v < 0
      ? "text-red-600   dark:text-red-400"
      : "text-gray-500  dark:text-gray-400";

export default function VehicleDataTable({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  console.log("data", data);

  const filtered = data.filter(
    (v) =>
      v.vehicleNo.toLowerCase().includes(search.toLowerCase()) ||
      v.vehicleTypeName?.toLowerCase().includes(search.toLowerCase()) ||
      v.companyName?.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          🚛 {t("vehicleDetails")}{" "}
          <span className="ml-2 text-sm font-normal text-gray-400">
            ({filtered.length})
          </span>
        </h2>
        <input
          type="text"
          placeholder={t("searchPlaceholder")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-64 rounded border border-gray-300 px-3 py-1.5 text-sm outline-none hover:border-green-500 focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800">
            <tr>
              {[
                "#",
                t("vehicleNo"),
                // "Type",
                // "Company",
                // "Ownership",
                t("totalKm"),
                t("kmpl"),
                t("standardKmpl"),
                t("trips"),
                t("income"),
                t("expense"),
                t("profitLoss"),
                t("fuel"),
                t("maintenanceCostShort"),
                t("docs"),
                t("status"),
              ].map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={13}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  {t("loading")}
                </td>
              </tr>
            ) : paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={13}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  {t("noVehicles")}
                </td>
              </tr>
            ) : (
              paginated.map((v, i) => {
                const pl = v.summary?.netProfitLoss ?? 0;
                const docExpired = v.documents?.expired ?? 0;
                const docExpiring = v.documents?.expiring ?? 0;

                return (
                  <tr
                    key={v.vehicleId}
                    className="border-t border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700/60 dark:hover:bg-gray-800/50"
                  >
                    {/* # */}
                    <td className="px-3 py-2 text-xs text-gray-400">
                      {(page - 1) * PER_PAGE + i + 1}
                    </td>

                    {/* Vehicle No */}
                    <td className="px-3 py-2">
                      <span className="font-semibold text-gray-800 dark:text-gray-100">
                        {v.vehicleNo}
                      </span>
                      {v.vehicleTypeName && (
                        <span className="ml-1 text-[10px] text-gray-400">
                          · {v.vehicleTypeName}
                        </span>
                      )}
                    </td>

                    {/* Type */}
                    <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                      {/*{v?.totalKmpl ?? "—"}*/}—
                    </td>

                    {/* T-KM */}
                    <td className="max-w-[130px] truncate px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                      {/*{v?.kmpl ?? "—"}*/}
                      —
                    </td>

                    {/* S-KMPL */}
                    <td className="px-3 py-2 text-xs capitalize text-gray-600 dark:text-gray-300">
                      {v.kmpl?.standardKmpl ?? "—"}
                    </td>

                    {/* Trips */}
                    <td className="px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                      {v.trip?.totalTrips ?? 0}
                      {(v.trip?.inTransitTrips ?? 0) > 0 && (
                        <span className="ml-1 rounded-full bg-blue-100 px-1 text-[9px] text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          {v.trip.inTransitTrips} {t("transit")}
                        </span>
                      )}
                    </td>

                    {/* Income */}
                    <td className="px-3 py-2 text-xs text-green-600 dark:text-green-400">
                      ৳ {Number(v.summary?.income ?? 0).toLocaleString("en-BD")}
                    </td>

                    {/* Expense */}
                    <td className="px-3 py-2 text-xs text-orange-600 dark:text-orange-400">
                      ৳{" "}
                      {Number(v.summary?.expense ?? 0).toLocaleString("en-BD")}
                    </td>

                    {/* P/L */}
                    <td
                      className={`px-3 py-2 text-xs font-semibold ${PL_BADGE(pl)}`}
                    >
                      {pl >= 0 ? "+" : ""}৳ {Number(pl).toLocaleString("en-BD")}
                    </td>

                    {/* Fuel cost */}
                    <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                      ৳{" "}
                      {Number(v.expense?.totalFuelCost ?? 0).toLocaleString(
                        "en-BD",
                      )}
                    </td>

                    {/* Maintenance cost */}
                    <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                      ৳{" "}
                      {Number(v.maintenance?.grandTotal ?? 0).toLocaleString(
                        "en-BD",
                      )}
                    </td>

                    {/* Documents */}
                    <td className="px-3 py-2 text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-gray-500 dark:text-gray-400">
                          {v.documents?.total ?? 0} {t("docs")}
                        </span>
                        {docExpired > 0 && (
                          <span className="text-[9px] text-red-500">
                            {docExpired} {t("expired")}
                          </span>
                        )}
                        {docExpiring > 0 && (
                          <span className="text-[9px] text-amber-500">
                            {docExpiring} {t("expiring")}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_BADGE[v.status] ?? STATUS_BADGE.active}`}
                      >
                        {t(`statuses.${v.status}`, { defaultValue: v.status })}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 dark:border-gray-700">
          <span className="text-xs text-gray-500">
            {t("pageOf", { page, totalPages, count: filtered.length })}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:hover:bg-gray-800"
            >
              ← {t("prev")}
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pg = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button
                  key={pg}
                  onClick={() => setPage(pg)}
                  className={`rounded border px-2 py-1 text-xs ${pg === page ? "border-green-500 bg-green-500 text-white" : "border-gray-200 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"}`}
                >
                  {pg}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:hover:bg-gray-800"
            >
              {t("next")} →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
