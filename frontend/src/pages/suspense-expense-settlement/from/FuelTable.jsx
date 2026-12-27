import Card from "@/components/ui/Card";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

export default function FuelTable({ suspenses }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });

  const totalQty = suspenses.reduce(
    (sum, s) => sum + Number(s.fuel_qty || 0),
    0,
  );

  const totalAmount = suspenses.reduce(
    (sum, s) => sum + Number(s.total_amount || 0),
    0,
  );

  return (
    <Card title={t("outside_fuel_details")}>
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead className="bg-slate-100 dark:bg-slate-800 dark:text-slate-200">
            <tr>
              <th className="border px-2 py-1">#</th>
              <th className="border px-2 py-1">{t("date")}</th>
              <th className="border px-2 py-1">{t("fuel")}</th>
              <th className="border px-2 py-1">{t("quantity_short")}</th>
              <th className="border px-2 py-1">{t("unit_price")}</th>
              <th className="border px-2 py-1">{t("total")}</th>
              <th className="border px-2 py-1">{t("odometer")}</th>
              <th className="border px-2 py-1">{t("source")}</th>
              <th className="border px-2 py-1">{t("payment")}</th>
              <th className="border px-2 py-1">{t("voucher")}</th>
              <th className="border px-2 py-1">{t("account_head")}</th>
              <th className="border px-2 py-1">{t("status")}</th>
              <th className="border px-2 py-1">{t("created_by")}</th>
              <th className="border px-2 py-1">{t("created_at")}</th>
            </tr>
          </thead>

          <tbody>
            {suspenses.map((s, i) => (
              <tr key={s.id} className="align-middle">
                <td className="border px-2 text-center">{i + 1}</td>

                <td className="border px-2">
                  {dayjs(s.fuel_date).format("DD MMM YYYY")}
                </td>

                <td className="border px-2 capitalize">{s.fuel?.fuel_name}</td>

                <td className="border px-2 text-right">{s.fuel_qty}</td>

                <td className="border px-2 text-right">{s.unit_price}</td>

                <td className="border px-2 text-right font-semibold">
                  {parseFloat(s.total_amount).toFixed(2)}
                </td>

                <td className="border px-2 text-right">{s.odometer}</td>

                <td className="border px-2 capitalize">{s.source_type}</td>

                <td className="border px-2 capitalize">{s.payment_source}</td>

                <td className="border px-2">{s.voucher_no}</td>
                <td className="border px-2">{s.account_head?.name}</td>

                <td className="border px-2 capitalize">{s.status}</td>

                <td className="border px-2">{s.crBy}</td>

                <td className="border px-2">
                  {dayjs(s.created_at).format("DD MMM YYYY, hh:mm A")}
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr className="bg-slate-100 font-semibold dark:bg-slate-700">
              <td colSpan={3} className="px-2 text-right">
                {t("total")}:
              </td>

              {/* Total Qty */}
              <td className="px-2 text-right">{totalQty}</td>

              {/* Empty Unit Price */}
              <td className="px-2"></td>

              {/* Total Amount */}
              <td className="px-2 text-right">{totalAmount.toFixed(2)}</td>

              {/* Remaining columns */}
              <td colSpan={8}></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  );
}
