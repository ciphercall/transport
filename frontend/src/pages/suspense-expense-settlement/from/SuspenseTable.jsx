import Card from "@/components/ui/Card";
import { useTranslation } from "react-i18next";

export default function SuspenseTable({ suspenses, advanceTotal }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });

  return (
    <Card title={t("suspense_list")}>
      <table className="min-w-full border text-sm">
        <thead className="bg-slate-100 dark:bg-slate-800 dark:text-slate-200">
          <tr>
            <th className="w-[4%] border px-2 py-1 text-center">#</th>
            <th className="w-[10%] border px-2 py-1">{t("voucher")}</th>
            <th className="w-[10%] border px-2 py-1">{t("date")}</th>
            <th className="w-[25%] border px-2 py-1">{t("trip")}</th>
            <th className="w-[20%] border px-2 py-1">{t("driver")}</th>
            <th className="w-[15%] border px-2 py-1">{t("vehicle")}</th>
            <th className="w-[10%] border px-2 py-1 text-right">
              {t("amount")}
            </th>
            <th className="w-[8%] border px-2 py-1">{t("payment")}</th>
            <th className="w-[10%] border px-2 py-1">{t("purpose")}</th>
          </tr>
        </thead>

        <tbody>
          {suspenses.map((s, i) => (
            <tr key={i} className="align-middle">
              {/* <td className="border px-2 text-center">{i + 1}</td> */}
              <td className="border px-2 text-center">{s.id}</td>
              {/* Voucher */}
              <td className="border px-2">{s.voucher_number}</td>
              <td className="border px-2">{s.issue_date}</td>

              {/* Trip */}
              <td className="border px-2">{s.trip?.tripTitle || "-"}</td>

              {/* Driver */}
              <td className="border px-2">{s.employee?.employeeName || "-"}</td>

              {/* Vehicle */}
              <td className="border px-2">{s.vehicle?.tVehicleNo || "-"}</td>

              {/* Amount */}
              <td className="border px-2 text-right">
                {parseFloat(s.advance_amount || 0).toFixed(2)}
              </td>

              {/* Payment */}
              <td className="border px-2">{s.payment_method}</td>

              {/* Purpose */}
              <td className="border px-2">{s.purpose}</td>
            </tr>
          ))}

          {/* Total Row */}
          <tr className="bg-slate-50 font-semibold dark:bg-slate-700">
            <td colSpan={6} className="px-2 text-right">
              {t("total")}:
            </td>
            <td className="px-2 text-right">{advanceTotal.toFixed(2)}</td>
            <td colSpan={2}></td>
          </tr>
        </tbody>
      </table>
    </Card>
  );
}
