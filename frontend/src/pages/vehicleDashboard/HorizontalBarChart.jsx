import { Bar } from "react-chartjs-2";
import { useTranslation } from "react-i18next";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
);

const fmt = (v) =>
  "৳" + Number(v).toLocaleString("en-BD", { maximumFractionDigits: 0 });

export default function HorizontalBarChart({
  items = [],
  labelKey,
  valueKey,
  color = "#1D9E75",
}) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const isDark = useDarkMode();

  const labels = items.map((d) => d?.[labelKey] ?? "");
  const values = items.map((d) => Number(d?.[valueKey] || 0));

  const data = {
    labels,
    datasets: [
      {
        label: t("value"),
        data: values,

        backgroundColor: items.map((_, i) => {
          const opacity = Math.max(0.3, 1 - i * 0.1);
          return (
            color +
            Math.floor(opacity * 255)
              .toString(16)
              .padStart(2, "0")
          );
        }),

        borderColor: color,
        borderWidth: 1,
        borderRadius: 4,
        barThickness: 22,
        maxBarThickness: 40,
      },
    ],
  };

  const options = {
    indexAxis: "y", // ✅ horizontal bar

    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      mode: "index",
      intersect: false,
    },

    plugins: {
      legend: { display: false },

      tooltip: {
        enabled: true,
        mode: "index",
        intersect: false,

        callbacks: {
          label: (ctx) => fmt(ctx.parsed.x), // ✅ IMPORTANT FIX
        },
      },

      title: {
        display: false,
      },
    },

    scales: {
      x: {
        grid: {
          color: isDark ? "rgba(255,255,255,0.06)" : "rgba(128,128,128,0.1)",
        },

        ticks: {
          color: isDark ? "#aaa" : "#888",
          font: { size: 11 },

          callback: (v) =>
            v >= 1000 ? "৳" + (v / 1000).toFixed(1) + "k" : "৳" + v,
        },
      },

      y: {
        grid: { display: false },

        ticks: {
          color: isDark ? "#aaa" : "#888",
          font: { size: 11 },

          callback: function (val) {
            const label = this.getLabelForValue(val);
            return label.length > 16 ? label.slice(0, 16) + "…" : label;
          },
        },
      },
    },
  };

  return (
    <div style={{ width: "100%", height: 300 }}>
      <Bar data={data} options={options} />
    </div>
  );
}
