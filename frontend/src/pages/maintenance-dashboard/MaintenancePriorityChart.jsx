import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title } from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title);

const PRIORITY_COLORS = {
  low:      "#10b981",
  medium:   "#f59e0b",
  high:     "#ef4444",
  critical: "#7c3aed",
};

export default function MaintenancePriorityChart({ data = [], loading, printMode = false }) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "maintenanceDashboard" });
  const language = i18n.language;
  const [isDarkMode] = useDarkMode();

  const textColor = printMode ? "#111827" : (isDarkMode ? "#f3f4f6" : "#111827");
  const gridColor = printMode ? "rgba(0,0,0,0.06)" : (isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)");
  const bgColor   = printMode ? "#ffffff" : (isDarkMode ? "#1f2937" : "#ffffff");
  const border    = printMode ? "#e5e7eb" : (isDarkMode ? "#374151" : "#e5e7eb");

  const chartData = useMemo(() => ({
    labels: data.map((d) => t(`priorities.${d.priority}`, { defaultValue: d.priority })),
    datasets: [{
      label: t("requests"),
      data:  data.map((d) => d.count),
      backgroundColor: data.map((d) => (PRIORITY_COLORS[d.priority] ?? "#6b7280") + "cc"),
      borderColor:     data.map((d) =>  PRIORITY_COLORS[d.priority] ?? "#6b7280"),
      borderWidth: 2,
      borderRadius: 8,
    }],
  }), [data, language]);

  const options = useMemo(() => ({
    responsive:          printMode ? false : true,
    maintainAspectRatio: printMode ? false : true,
    animation:           printMode ? false : {},
    plugins: {
      legend: { display: false },
      title: {
        display: true, text: t("requestsByPriority"),
        color: textColor, font: { size: 13, weight: "600" },
        padding: { bottom: 8 },
      },
      tooltip: {
        titleColor: textColor, bodyColor: textColor,
        backgroundColor: bgColor, borderColor: border, borderWidth: 1,
      },
    },
    scales: {
      x: { ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: textColor, font: { size: 10 }, stepSize: 1 }, grid: { color: gridColor } },
    },
  }), [isDarkMode, printMode, textColor, gridColor, bgColor, border, language]);

  if (data.length === 0 || loading) {
    return (
      <div
        className={printMode ? undefined : "rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10"}
        style={printMode ? { fontSize: 12, color: "#9ca3af" } : undefined}
      >
        {loading ? t("loading") : t("noData")}
      </div>
    );
  }

  if (printMode) {
    return (
      <div style={{ width: 480, height: 240 }}>
        <Bar
          key={`priority-print-${language}`}
          data={chartData}
          options={options}
          width={480}
          height={240}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <Bar key={`priority-${isDarkMode}-${language}`} data={chartData} options={options} />
    </div>
  );
}
