import { useTranslation } from "react-i18next";
const STATUS_LABELS = {
  draft: "Draft",
  inTransit: "In Transit",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
  booking: "Booking",
};

const STATUS_COLORS = {
  draft: "#6b7280",
  inTransit: "#3b82f6",
  delivered: "#22c55e",
  completed: "#14b8a6",
  cancelled: "#ef4444",
  booking: "#8b5cf6",
};

/* ── Print-safe Vehicle Trip Table ── */
export default function PrintVTable({ data = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noData")}</p>;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <thead>
        <tr style={{ background: "#f9fafb" }}>
          {["#", t("vehicle"), t("tripCode"), t("cost"), t("status")].map((h) => (
            <th
              key={h}
              style={{
                padding: "6px 10px",
                textAlign:
                  h === t("cost")
                    ? "right"
                    : h === t("status")
                      ? "center"
                      : "left",
                fontWeight: 600,
                color: "#374151",
                borderBottom: "1px solid #e5e7eb",
                whiteSpace: "nowrap",
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => {
          const tripCodes = row.tripCode
            ? row.tripCode.split("|").map((c) => c.trim())
            : [];
          const statusLabel =
            t(`statuses.${row.status}`, { defaultValue: STATUS_LABELS[row.status] ?? row.status ?? t("statuses.draft") });
          const statusColor = STATUS_COLORS[row.status] ?? "#6b7280";

          return (
            <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
              <td style={{ padding: "5px 10px", color: "#9ca3af" }}>{i + 1}</td>
              <td
                style={{
                  padding: "5px 10px",
                  fontWeight: 500,
                  color: "#111827",
                }}
              >
                {row.vehicle}
              </td>
              <td style={{ padding: "5px 10px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {tripCodes.map((code) => (
                    <span
                      key={code}
                      style={{
                        background: "#eef2ff",
                        color: "#4f46e5",
                        fontSize: 10,
                        fontWeight: 500,
                        padding: "1px 6px",
                        borderRadius: 4,
                      }}
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </td>
              <td
                style={{
                  padding: "5px 10px",
                  textAlign: "right",
                  color: "#2563eb",
                  fontWeight: 600,
                }}
              >
                ৳ {Number(row.cost).toLocaleString("en-BD")}
              </td>
              <td style={{ padding: "5px 10px", textAlign: "center" }}>
                <span
                  style={{
                    background: statusColor + "20",
                    color: statusColor,
                    fontSize: 10,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 999,
                  }}
                >
                  {statusLabel}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
