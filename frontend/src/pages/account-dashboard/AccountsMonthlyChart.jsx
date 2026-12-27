import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Title, Filler } from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
  Filler,
);

export default function AccountsMonthlyChart({
  data = [],
  loading,
  printMode = false,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const [isDarkMode] = useDarkMode();
  const dark = printMode ? false : isDarkMode;
  const textColor = printMode ? "#111827" : isDarkMode ? "#f3f4f6" : "#111827";
  const gridColor = dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)";
  const bgColor = dark ? "#1f2937" : "#ffffff";
  const border = dark ? "#374151" : "#e5e7eb";

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.month),
      datasets: [
        {
          label: t("income"),
          data: data.map((d) => d.income),
          borderColor: "#10b981",
          backgroundColor: "#10b98122",
          tension: 0.4,
          fill: true,
          pointBackgroundColor: "#10b981",
        },
        {
          label: t("expenseLabel"),
          data: data.map((d) => d.expense),
          borderColor: "#ef4444",
          backgroundColor: "#ef444422",
          tension: 0.4,
          fill: true,
          pointBackgroundColor: "#ef4444",
        },
        {
          label: t("profit"),
          data: data.map((d) => d.profit),
          borderColor: "#3b82f6",
          backgroundColor: "#3b82f622",
          tension: 0.4,
          fill: false,
          pointBackgroundColor: "#3b82f6",
          borderDash: [5, 5],
        },
      ],
    }),
    [data, dark],
  );

  const options = useMemo(
    () => ({
      responsive: !printMode,
      maintainAspectRatio: !printMode,
      animation: printMode ? false : {},
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: textColor, padding: 10, font: { size: 10 } },
        },
        title: {
          display: true,
          text: t("monthlyIncomeExpense"),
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
            label: (c) => ` ৳ ${Number(c.parsed.y).toLocaleString("en-BD")}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { size: 10 } },
          grid: { color: gridColor },
        },
        y: {
          ticks: {
            color: textColor,
            font: { size: 9 },
            callback: (v) => `৳${(v / 1000).toFixed(0)}k`,
          },
          grid: { color: gridColor },
        },
      },
    }),
    [dark, printMode],
  );

  if (data.length === 0 || loading) {
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noMonthlyData")}</p>;
  }

  if (printMode) {
    return (
      <div style={{ width: 500, height: 260, margin: "0 auto" }}>
        <Line
          key="monthly-print"
          data={chartData}
          options={options}
          width={500}
          height={260}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <Line key={`monthly-${dark}`} data={chartData} options={options} />
    </div>
  );
}