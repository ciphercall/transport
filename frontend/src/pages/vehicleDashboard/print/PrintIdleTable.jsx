import { useTranslation } from "react-i18next";

export default function PrintIdleTable({ data = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("idleVehicles")}</p>;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <thead>
        <tr style={{ background: "#f9fafb" }}>
          {[
            "#",
            "Vehicle No",
            "Type",
            "Company",
            "Capacity",
            "Odometer",
            "Doc Status",
          ].map((h) => (
            <th
              key={h}
              style={{
                padding: "6px 10px",
                textAlign: "left",
                fontWeight: 600,
                color: "#374151",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((v, i) => {
          const expired = v.documents?.expired ?? 0;
          const expiring = v.documents?.expiring ?? 0;
          const docLabel =
            expired > 0
              ? `${expired} Expired`
              : expiring > 0
                ? `${expiring} Expiring`
                : "OK";
          const docColor =
            expired > 0 ? "#dc2626" : expiring > 0 ? "#d97706" : "#16a34a";
          return (
            <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
              <td style={{ padding: "5px 10px", color: "#9ca3af" }}>{i + 1}</td>
              <td
                style={{
                  padding: "5px 10px",
                  fontWeight: 600,
                  color: "#111827",
                }}
              >
                {v.vehicleNo}
              </td>
              <td style={{ padding: "5px 10px", color: "#6b7280" }}>
                {v.vehicleTypeName}
              </td>
              <td style={{ padding: "5px 10px", color: "#6b7280" }}>
                {v.companyName}
              </td>
              <td style={{ padding: "5px 10px", color: "#374151" }}>
                {Number(v.capacity).toLocaleString()} {v.capacityUnit}
              </td>
              <td style={{ padding: "5px 10px", color: "#374151" }}>
                {v.currentOdometer != null
                  ? v.currentOdometer.toLocaleString() + " km"
                  : "—"}
              </td>
              <td
                style={{
                  padding: "5px 10px",
                  fontWeight: 600,
                  color: docColor,
                }}
              >
                {docLabel}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
