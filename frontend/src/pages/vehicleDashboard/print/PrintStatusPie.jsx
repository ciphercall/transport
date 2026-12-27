import { useTranslation } from "react-i18next";

import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend, Title);

const STATUS_COLORS = {
  active: "#10b981",
  inactive: "#ef4444",
  idle: "#f59e0b",
  workshop: "#6366f1",
};

export default function PrintStatusPie({ data = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noData")}</p>;

  const total = data.reduce((s, d) => s + d.count, 0);

  const chartData = {
    labels: data.map(
      (d) => t(`statuses.${d.status}`, { defaultValue: d.status }),
    ),
    datasets: [
      {
        data: data.map((d) => d.count),
        backgroundColor: data.map((d) => STATUS_COLORS[d.status] ?? "#6b7280"),
        borderColor: "#ffffff",
        borderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    animation: false,
    cutout: "65%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: "#111827", font: { size: 11 } },
      },
      title: {
        display: true,
        text: t("vehicleStatusDistribution"),
        color: "#111827",
        font: { size: 13, weight: "600" },
      },
    },
  };

  return (
    <div style={{ maxWidth: 300, margin: "0 auto", position: "relative" }}>
      <Doughnut key="status-print" data={chartData} options={options} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <span style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>
          {total}
        </span>
        <span style={{ fontSize: 11, color: "#6b7280" }}>{t("total")}</span>
      </div>
    </div>
  );
}
