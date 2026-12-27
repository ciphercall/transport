import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PolarArea } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);

const COLORS = ["#10b981", "#ef4444", "#3b82f6"];

export default function AccountsCashFlowChart({
  data = [],
  loading,
  printMode = false,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const [isDarkMode] = useDarkMode();
  const dark = printMode ? false : isDarkMode;
  const textColor = printMode ? "#111827" : isDarkMode ? "#f3f4f6" : "#111827";
  const gridColor = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const bgColor = dark ? "#1f2937" : "#ffffff";
  const border = dark ? "#374151" : "#e5e7eb";

  const filtered = data.filter((d) => d.value > 0);
  const translateLabel = (item) => {
    const key = { "bank in": "bankIn", "bank out": "bankOut", income: "income", expense: "expenseLabel" }[
      String(item?.key || item?.label || "").replace(/[_-]/g, " ").toLowerCase()
    ];
    return key ? t(key, { defaultValue: item.label }) : item.label;
  };

  const chartData = useMemo(
    () => ({
      labels: filtered.map(translateLabel),
      datasets: [
        {
          label: "৳",
          data: filtered.map((d) => d.value),
          backgroundColor: filtered.map(
            (_, i) => COLORS[i % COLORS.length] + "99",
          ),
          borderColor: filtered.map((_, i) => COLORS[i % COLORS.length]),
          borderWidth: 2,
        },
      ],
    }),
    [dark, JSON.stringify(filtered)],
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
          text: t("cashBankFlow"),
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
            label: (c) => ` ৳ ${Number(c.parsed.r).toLocaleString("en-BD")}`,
          },
        },
      },
      scales: {
        r: {
          ticks: {
            color: textColor,
            backdropColor: "transparent",
            font: { size: 9 },
          },
          grid: { color: gridColor },
          pointLabels: { color: textColor },
        },
      },
    }),
    [dark, printMode],
  );

  if (filtered.length === 0 || loading) {
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noFlowData")}</p>;
  }

  if (printMode) {
    return (
      <div style={{ width: 340, height: 340, margin: "0 auto" }}>
        <PolarArea
          key="cashflow-print"
          data={chartData}
          options={options}
          width={340}
          height={340}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <PolarArea key={`cashflow-${dark}`} data={chartData} options={options} />
    </div>
  );
}
