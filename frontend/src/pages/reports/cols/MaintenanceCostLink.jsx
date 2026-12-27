import React from "react";
import { Link } from "react-router-dom";

export default function MaintenanceCostLink({ row, filters }) {
  const value = row?.operation?.expense?.mainIssueCost ?? 0;
  if (!row?.id) return value;
  const query = new URLSearchParams({
    vehicleId: String(row.id),
    vehicleNo: row.tVehicleNo || "",
    autoSearch: "1",
  });
  if (filters.start_date) query.set("startDate", filters.start_date);
  if (filters.end_date) query.set("endDate", filters.end_date);
  return (
    <>
      <Link
        to={`/new-maintenance-report?${query}`}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-blue-600 underline underline-offset-2 hover:text-emerald-600 dark:text-blue-300 print:hidden"
        title={`View maintenance report for ${row.tVehicleNo || row.id}`}
      >
        {value}
      </Link>
      <span className="hidden print:inline">{value}</span>
    </>
  );
}
