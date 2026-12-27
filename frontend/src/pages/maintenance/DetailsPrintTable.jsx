import { useTranslation } from "react-i18next";

export default function DetailsPrintTable({ item, selectedColumns }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "maintenanceList",
  });

  return (
    <>
      <tr>
        <td
          colSpan={selectedColumns.length}
          className="border bg-gray-50 px-3 py-2"
        >
          <p className="mb-2 text-sm font-semibold">{t("parts_details")}</p>

          <table className="w-full border border-gray-300 text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">{t("part_name")}</th>
                <th className="border px-2 py-1">{t("part_type")}</th>
                <th className="border px-2 py-1">{t("unit")}</th>
                <th className="border px-2 py-1">{t("quantity_short")}</th>
                <th className="border px-2 py-1">{t("unit_price")}</th>
                <th className="border px-2 py-1">{t("total")}</th>
                <th className="border px-2 py-1">{t("batch")}</th>
                <th className="border px-2 py-1">{t("source")}</th>
                <th className="border px-2 py-1">{t("warranty")}</th>
                <th className="border px-2 py-1">{t("remarks")}</th>
              </tr>
            </thead>

            <tbody>
              {item.details.map((d, i) => (
                <tr key={i}>
                  <td className="px-2 py-1">
                    {d.part_name}
                    {!!d.serial_no?.length && (
                      <span className="text-slate-700">
                        {" "}
                        [
                        {Array.isArray(d.serial_no)
                          ? d.serial_no.join(", ")
                          : d.serial_no}
                        ]
                      </span>
                    )}
                  </td>
                  <td className="border px-2 py-1">{d.part_type}</td>
                  <td className="border px-2 py-1">{d.unit}</td>
                  <td className="border px-2 py-1">{d.quantity}</td>
                  <td className="border px-2 py-1">{d.unit_price}</td>
                  <td className="border px-2 py-1">{d.total_price}</td>
                  <td className="border px-2 py-1">{d.batch_no}</td>
                  <td className="border px-2 py-1">{d.source}</td>
                  <td className="border px-2 py-1">
                    {d.is_warranty ? t("yes") : t("no_value")}
                  </td>
                  <td className="border px-2 py-1">{d.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </td>
      </tr>
    </>
  );
}
