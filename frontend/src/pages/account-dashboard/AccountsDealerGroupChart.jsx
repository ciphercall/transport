import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title } from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
);

export default function AccountsDealerGroupChart({
  data = [],
  loading,
  printMode = false,
}) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const language = i18n.language;
  const [isDarkMode] = useDarkMode();
  const dark = printMode ? false : isDarkMode;
  const textColor = printMode ? "#111827" : isDarkMode ? "#f3f4f6" : "#111827";
  const gridColor = dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)";
  const bgColor = dark ? "#1f2937" : "#ffffff";
  const border = dark ? "#374151" : "#e5e7eb";

  const filtered = data.filter((d) => d.balance > 0);

  const chartData = useMemo(
    () => ({
      labels: filtered.map((d) => d.dealerGroup),
      datasets: [
        {
          label: t("balance"),
          data: filtered.map((d) => d.balance),
          backgroundColor: filtered.map(
            (_, i) => `hsl(${190 + i * 35}, 70%, ${dark ? 55 : 48}%)cc`,
          ),
          borderColor: filtered.map(
            (_, i) => `hsl(${190 + i * 35}, 70%, ${dark ? 55 : 48}%)`,
          ),
          borderWidth: 2,
          borderRadius: 8,
          yAxisID: "y",
        },
        {
          label: t("count"),
          data: filtered.map((d) => d.count),
          backgroundColor: dark
            ? "rgba(251,191,36,0.3)"
            : "rgba(251,191,36,0.5)",
          borderColor: "#f59e0b",
          borderWidth: 2,
          borderRadius: 8,
          type: "line",
          yAxisID: "y1",
          tension: 0.4,
          pointBackgroundColor: "#f59e0b",
        },
      ],
    }),
    [dark, JSON.stringify(filtered), language],
  );

  const options = useMemo(
    () => ({
      responsive: !printMode,
      maintainAspectRatio: !printMode,
      animation: printMode ? false : {},
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: textColor, padding: 10, font: { size: 10 } },
        },
        title: {
          display: true,
          text: t("dealerGroupBalance"),
          color: textColor,
          font: { size: 14, weight: "600" },
          padding: { bottom: 8 },
        },
        tooltip: {
          titleColor: textColor,
          bodyColor: textColor,
          backgroundColor: bgColor,
          borderColor: border,
          borderWidth: 1,
          callbacks: {
            label: (c) =>
              c.dataset.yAxisID === "y"
                ? ` ৳ ${Number(c.parsed.y).toLocaleString("en-BD")}`
                : ` ${t("count")}: ${c.parsed.y}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { size: 9 } },
          grid: { display: false },
        },
        y: {
          ticks: {
            color: textColor,
            font: { size: 9 },
            callback: (v) => `৳${(v / 1000).toFixed(0)}k`,
          },
          grid: { color: gridColor },
          position: "left",
        },
        y1: {
          ticks: { color: "#f59e0b", font: { size: 9 } },
          grid: { display: false },
          position: "right",
        },
      },
    }),
    [dark, printMode, language],
  );

  if (filtered.length === 0 || loading) {
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noBalanceData")}</p>;
  }

  if (printMode) {
    return (
      <div style={{ width: 480, height: 260, margin: "0 auto" }}>
        <Bar
          key="dealer-print"
          data={chartData}
          options={options}
          width={480}
          height={260}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <Bar key={`dealer-${dark}`} data={chartData} options={options} />
    </div>
  );
}
