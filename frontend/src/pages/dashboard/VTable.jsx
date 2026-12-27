import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import TripCodeList from "./TripCodeList";

// Status badge config
const STATUS_STYLES = {
  draft:
    "bg-gray-100    text-gray-700   dark:bg-gray-700/40   dark:text-gray-300",
  inTransit:
    "bg-blue-100    text-blue-700   dark:bg-blue-900/30   dark:text-blue-400",
  delivered:
    "bg-green-100   text-green-700  dark:bg-green-900/30  dark:text-green-400",
  completed:
    "bg-teal-100    text-teal-700   dark:bg-teal-900/30   dark:text-teal-400",
  cancelled:
    "bg-red-100     text-red-700    dark:bg-red-900/30    dark:text-red-400",
  booking:
    "bg-violet-100  text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
};

const STATUS_LABELS = {
  draft: "Draft",
  inTransit: "In Transit",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
  booking: "Booking",
};

export default function VTable({ data = [] }) {
  const [expandedRow, setExpandedRow] = useState(null);
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  if (data.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
        {t("noData")}
      </div>
    );
  }

  return (
    <div className="w-full">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        {/* ── Sticky header ── */}
        <thead className="sticky top-0 z-10 bg-gray-50 shadow-sm dark:bg-gray-800">
          <tr className="text-left">
            <th className="whitespace-nowrap px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
              #
            </th>
            <th className="whitespace-nowrap px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
              {t("vehicle")}
            </th>
            <th className="whitespace-nowrap px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
              {t("tripCode")}
            </th>
            <th className="whitespace-nowrap px-4 py-2 text-right text-xs font-semibold text-gray-600 dark:text-gray-300">
              {t("cost")}
            </th>
            <th className="whitespace-nowrap px-4 py-2 text-center text-xs font-semibold text-gray-600 dark:text-gray-300">
              {t("status")}
            </th>
          </tr>
        </thead>

        {/* ── Body ── */}
        <tbody>
          {data.map((row, index) => {
            const statusKey = row.status ?? "draft";
            const badgeClass = STATUS_STYLES[statusKey] ?? STATUS_STYLES.draft;
            const badgeLabel = t(`statuses.${statusKey}`, {
              defaultValue: STATUS_LABELS[statusKey] ?? statusKey,
            });

            // split multiple trip codes into badge list
            const tripCodes = row.tripCode
              ? row.tripCode
                  .split("|")
                  .map((c) => c.trim())
                  .filter(Boolean)
              : [];

            return (
              <tr
                key={`${row.vehicle}-${index}`}
                className="border-t border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700/60 dark:hover:bg-gray-800/50"
              >
                {/* # */}
                <td className="px-4 py-2 text-xs text-gray-400 dark:text-gray-500">
                  {index + 1}
                </td>

                {/* Vehicle */}
                <td className="px-4 py-2">
                  <span className="font-medium text-gray-800 dark:text-gray-100">
                    {row.vehicle}
                  </span>
                </td>

                {/* Trip codes – pill badges */}
                <td className="px-4 py-2">
                  <TripCodeList
                    key={row.tripCode}
                    codes={tripCodes}
                    expanded={expandedRow?.data === data && expandedRow?.index === index}
                    onExpandedChange={(expanded) => setExpandedRow(expanded ? { data, index } : null)}
                  />
                </td>

                {/* Cost */}
                <td className="px-4 py-2 text-right text-xs font-semibold text-blue-600 dark:text-blue-400">
                  ৳ {Number(row.cost).toLocaleString("en-BD")}
                </td>

                {/* Status badge */}
                <td className="px-4 py-2 text-center">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}
                  >
                    {badgeLabel}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
