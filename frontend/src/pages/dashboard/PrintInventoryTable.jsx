import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";
import useSectorCodeMap from "@/hooks/useSectorCodeMap.js";
const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

export default function PrintInventoryTable({ data = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });

  // Rows only carry `sectorName` / `sectorId`; the read-only `sectorCode`
  // (HRM sync) is resolved from the sector master when it is missing.
  const needsCodeLookup = useMemo(
    () =>
      (data || []).some(
        (row) =>
          (row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode ?? "") ===
            "" && (row?.sectorId ?? row?.sector_id ?? row?.sector?.id) != null,
      ),
    [data],
  );
  const { labelFor } = useSectorCodeMap({ enabled: needsCodeLookup });

  const sectorText = (row) => {
    const id = row?.sectorId ?? row?.sector_id ?? row?.sector?.id;
    const name =
      row?.sectorName ??
      row?.sector_name ??
      (typeof row?.sector === "object" ? row?.sector?.name : row?.sector) ??
      "";
    const rowCode =
      row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode;

    // Rows that already carry the read-only code need no master lookup.
    if (rowCode !== null && rowCode !== undefined && rowCode !== "") {
      // `Name (code)` — sectorCode is read-only (HRM sync).
      return sectorLabel({ name, sectorCode: rowCode }, String(name || "—"));
    }

    return labelFor(id, String(name || ""));
  };

  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noInventoryData")}</p>;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <thead>
        <tr style={{ background: "#f9fafb" }}>
          {[t("product"), t("sector"), t("closing"), t("issueQty"), t("stockValue")].map(
            (h) => (
              <th
                key={h}
                style={{
                  padding: "6px 10px",
                  textAlign: h === t("stockValue") ? "right" : "left",
                  fontWeight: 600,
                  color: "#374151",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                {h}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
            <td
              style={{ padding: "5px 10px", fontWeight: 500, color: "#111827" }}
            >
              {row.productName}
            </td>
            <td style={{ padding: "5px 10px", color: "#6b7280", fontSize: 11 }}>
              {sectorText(row)}
            </td>
            <td style={{ padding: "5px 10px", color: "#374151" }}>
              {row.closing}
            </td>
            <td style={{ padding: "5px 10px", color: "#ea580c" }}>
              {row.issueQty}
            </td>
            <td
              style={{
                padding: "5px 10px",
                textAlign: "right",
                color: "#2563eb",
                fontWeight: 600,
              }}
            >
              ৳ {fmt(row.stockValue)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
