import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export default function CustomerBillPrintTable({ data = [] }) {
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
    "w-[20%]", // Customer
    "w-[15%]", // Head
    "w-[12%]", // Date
    "w-[10%]", // V No
    "w-[10%]", // Amount
    "w-[15%]", // Note
    "w-[10%]", // Auth
  ];

  // Calculate total amount
  const totalAmount = data.reduce(
    (sum, item) => sum + (parseFloat(item.amount) || 0),
    0,
  );

  return (
    <div className="w-full overflow-x-auto">
      <table className="border-black w-full border-collapse border text-sm text-gray-700">
        <thead>
          <tr>
            <th className={`${colWidths[0]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.status")}
            </th>
            <th className={`${colWidths[1]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.customer")}
            </th>
            <th className={`${colWidths[2]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.head")}
            </th>
            <th className={`${colWidths[3]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.date")}
            </th>
            <th className={`${colWidths[4]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.voucher_no")}
            </th>
            <th className={`${colWidths[5]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.amount")}
            </th>
            <th className={`${colWidths[6]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.note")}
            </th>
            <th className={`${colWidths[7]} border-black border px-2 py-1`}>
              {t("tripCustomerBills.authorization")}
            </th>
          </tr>
        </thead>
        {Object.values(groupedData).map(({ trip, items }, index) => {
          // ✅ Calculate total for this trip
          const tripTotal = items.reduce(
            (sum, item) => sum + (parseFloat(item.amount) || 0),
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
                    <span className="font-semibold text-slate-700">
                      {t("tripCustomerBills.trip")}: {trip?.trip_code} —{" "}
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
                          ? "tripCustomerBills.bill"
                          : "tripCustomerBills.bills",
                      )}
                    </span>

                    {/* ✅ Total Trip Bill */}
                    <span className="rounded bg-white/70 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm dark:bg-slate-900/40 dark:text-slate-200">
                      {t("tripCustomerBills.total")}:{" "}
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
              {items.map((item) => (
                <tr key={item.id}>
                  <td
                    className={`${colWidths[0]} border-black border px-2 py-1`}
                  >
                    {t(`tripCustomerBills.${item.status?.toLowerCase()}`, {
                      defaultValue: item.status || "-",
                    })}
                  </td>
                  <td
                    className={`${colWidths[1]} border-black border px-2 py-1`}
                  >
                    {item.customer?.tradeName || "-"} (
                    {item.customer?.dealerCode || "-"})
                  </td>
                  <td
                    className={`${colWidths[2]} border-black border px-2 py-1`}
                  >
                    {item.accountLedgerName?.name || "-"}
                  </td>
                  <td
                    className={`${colWidths[3]} border-black border px-2 py-1`}
                  >
                    {formatDate(item.date) || "-"}
                  </td>
                  <td
                    className={`${colWidths[4]} border-black border px-2 py-1`}
                  >
                    {item.voucher_number || "-"}
                  </td>
                  <td
                    className={`${colWidths[5]} border-black border px-2 py-1 text-right`}
                  >
                    {parseFloat(item.amount)?.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    }) || "0.00"}
                  </td>
                  <td
                    className={`${colWidths[6]} border-black border px-2 py-1`}
                  >
                    {item.note || "-"}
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
              {t("tripCustomerBills.total")}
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
