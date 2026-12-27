import HorizontalBarChart from "@/pages/vehicleDashboard/HorizontalBarChart.jsx";
import { useTranslation } from "react-i18next";

export default function PrintBarSection({ title, items = [], labelKey, valueKey, color }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const filtered = items.filter((d) => (d[valueKey] ?? 0) > 0);
  if (!filtered.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noData")}</p>;

  return (
    <div>
      <h3
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#374151",
          marginBottom: 6,
        }}
      >
        {title}
      </h3>
      <HorizontalBarChart
        items={filtered}
        labelKey={labelKey}
        valueKey={valueKey}
        color={color}
        height={Math.max(filtered.length * 44 + 60, 140) + "px"}
        printMode
      />
    </div>
  );
}
