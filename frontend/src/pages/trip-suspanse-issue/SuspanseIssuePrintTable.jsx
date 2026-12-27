import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function SuspanseIssuePrintTable({ data = [] }) {
  const { t } = useTranslation();
  // Group data by trip
  const groupedData = data.reduce((acc, item) => {
    const tripId = item.trip?.id ?? "no-trip";
    if (!acc[tripId]) acc[tripId] = { trip: item.trip, items: [] };
    acc[tripId].items.push(item);
    return acc;
  }, {});

  // Column widths
  const colWidths = [
    "w-[8%]", // Status
    "w-[15%]", // Customer
    "w-[10%]", // Head
    "w-[12%]", // Date
    "w-[10%]", // V No
    "w-[10%]", // Amount
    "w-[15%]", //
    "w-[10%]", //
    "w-[10%]", // Auth
  ];

  // Calculate total amount
  const totalAmount = data.reduce(
    (sum, item) => sum + (parseFloat(item.advance_amount) || 0),
    0,
  );

  console.log("data122", groupedData);

  return (
    <div className="w-full overflow-x-auto">
      <table className="border-black w-full border-collapse border text-sm text-gray-700">
        <thead>
          <tr>
            <th className={`${colWidths[0]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.status")}
            </th>
            <th className={`${colWidths[1]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.employee")}
            </th>
            <th className={`${colWidths[2]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.vehicle")}
            </th>
            <th className={`${colWidths[3]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.voucher_no")}
            </th>
            <th className={`${colWidths[4]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.issue_date")}
            </th>
            <th className={`${colWidths[5]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.advance_amount")}
            </th>
            <th className={`${colWidths[5]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.payment_head")}
            </th>
            <th className={`${colWidths[6]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.payment_method")}
            </th>
            <th className={`${colWidths[7]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.purpose")}
            </th>{" "}
            <th className={`${colWidths[8]} border-black border px-2 py-1`}>
              {t("tripSuspenseIssues.authorization")}
            </th>
          </tr>
        </thead>
        {Object.values(groupedData).map(({ trip, items }, index) => {
          // ✅ Calculate total for this trip
          const tripTotal = items.reduce(
            (sum, item) => sum + (parseFloat(item.advance_amount) || 0),
            0,
          );

          return (
            <tbody key={trip?.id || index}>
              {/* Trip Header */}
              <tr>
                <td
                  colSpan={8}
                  className="border-black border px-2 py-1 text-left font-bold"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Trip title */}
                    <span className="font-semibold capitalize text-slate-700">
                      {t("tripSuspenseIssues.trip")}: {trip?.trip_code} —{" "}
                      {trip?.tripTitle || "—"}
                    </span>

                    {/* Vehicle badge */}
                    {trip?.vehicleNo && (
                      <span className="rounded bg-gray-50 px-2 py-0.5 text-lg font-medium">
                        {trip.vehicleNo}
                      </span>
                    )}

                    {/* Number plate badge */}
                    {trip?.numberPlate && (
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-lg font-medium">
                        {trip.numberPlate}
                      </span>
                    )}

                    {/* Vehicle arrangement badge */}
                    {trip?.vehicleArrangement && (
                      <span className="rounded px-2 py-0.5 text-lg font-medium capitalize">
                        {trip.vehicleArrangement}
                      </span>
                    )}

                    {/* Row count */}
                    <span className="ml-auto text-slate-400 dark:text-slate-500">
                      {items.length}{" "}
                      {t(
                        items.length === 1
                          ? "tripSuspenseIssues.bill"
                          : "tripSuspenseIssues.bills",
                      )}
                    </span>

                    {/* ✅ Total Trip Bill */}
                    <span className="rounded bg-white/70 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm dark:bg-slate-900/40 dark:text-slate-200">
                      {t("tripSuspenseIssues.total")}:{" "}
                      {tripTotal.toLocaleString("en-US", {
                        style: "currency",
                        currency: "BDT",
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </td>
              </tr>

              {/* Trip rows */}
              {items.reverse().map((item) => (
                <tr key={item.id}>
                  <td
                    className={`${colWidths[0]} border-black border px-2 py-1`}
                  >
                    {t(`tripSuspenseIssues.${item.status?.toLowerCase()}`, {
                      defaultValue: item.status || "-",
                    })}
                  </td>
                  <td
                    className={`${colWidths[1]} border-black border px-2 py-1`}
                  >
                    {item.employee?.employeeName}
                  </td>
                  <td
                    className={`${colWidths[2]} border-black border px-2 py-1`}
                  >
                    {item.vehicle?.tVehicleNo || "—"}
                  </td>
                  <td
                    className={`${colWidths[3]} border-black border px-2 py-1`}
                  >
                    {item.voucher_number || "—"}
                  </td>
                  <td
                    className={`${colWidths[4]} border-black border px-2 py-1`}
                  >
                    {/* {item.created_at ? item.created_at.split("T")[0] : "—"} */}
                    {formatDate(item.created_at) || "-"}
                  </td>
                  <td
                    className={`${colWidths[5]} border-black border px-2 py-1 text-right`}
                  >
                    {item.advance_amount || "—"}
                  </td>
                  <td
                    className={`${colWidths[6]} border-black border px-2 py-1`}
                  >
                    {item?.bank?.name || "—"}
                  </td>
                  <td
                    className={`${colWidths[6]} border-black border px-2 py-1`}
                  >
                    {item.payment_method || "—"}
                  </td>
                  <td
                    className={`${colWidths[6]} border-black border px-2 py-1 capitalize`}
                  >
                    {item.purpose || "—"}
                  </td>
                  <td
                    className={`${colWidths[7]} border-black border px-2 py-1`}
                  >
                    {item.cr_by || "-"} / {item.app_by || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          );
        })}

        <tfoot>
          <tr>
            <td
              colSpan={5}
              className="border-black border px-2 py-1 text-right font-bold"
            >
              {t("tripSuspenseIssues.total")}
            </td>
            <td
              className={`${colWidths[5]} border-black border px-2 py-1 text-right font-bold`}
            >
              {totalAmount.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </td>
            <td colSpan={2}></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
