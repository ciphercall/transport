import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PolarArea } from "react-chartjs-2";

import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend, Title);

const COLORS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#14b8a6",
  "#6366f1",
];

export default function VehiclePolarChart({ summary = {}, loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const [isDarkMode] = useDarkMode();

  const textColor = isDarkMode ? "#f3f4f6" : "#111827";

  const gridColor = isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";

  const bgColor = isDarkMode ? "#1f2937" : "#ffffff";

  const borderCol = isDarkMode ? "#374151" : "#e5e7eb";

  const fields = [
    {
      label: t("totalIncome"),
      value: summary.totalIncome ?? 0,
    },
    {
      label: t("totalExpense"),
      value: summary.totalExpense ?? 0,
    },
    {
      label: t("totalProfit"),
      value: summary.totalProfit ?? 0,
    },
    {
      label: t("totalLoss"),
      value: summary.totalLoss ?? 0,
    },
    {
      label: t("fuelCost"),
      value: summary.totalFuelCost ?? 0,
    },
    {
      label: t("maintenanceCost"),
      value: summary.totalMaintenanceCost ?? 0,
    },
    {
      label: t("driverBill"),
      value: summary.totalDriverBill ?? 0,
    },
  ].filter((f) => f.value > 0);

  const data = useMemo(
    () => ({
      labels: fields.map((f) => f.label),

      datasets: [
        {
          label: t("value"),

          data: fields.map((f) => f.value),

          backgroundColor: fields.map(
            (_, i) => COLORS[i % COLORS.length] + "99",
          ),

          borderColor: fields.map((_, i) => COLORS[i % COLORS.length]),

          borderWidth: 2,
        },
      ],
    }),
    [fields],
  );

  const options = useMemo(
    () => ({
      responsive: true,

      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",

          labels: {
            color: textColor,
            padding: 10,

            font: {
              size: 10,
            },
          },
        },

        title: {
          display: true,
          text: t("financialOverview"),

          color: textColor,

          font: {
            size: 16,
            weight: "700",
          },

          padding: {
            bottom: 15,
          },
        },

        tooltip: {
          titleColor: textColor,
          bodyColor: textColor,

          backgroundColor: bgColor,

          borderColor: borderCol,
          borderWidth: 1,

          callbacks: {
            label: (ctx) =>
              ` ৳ ${Number(ctx.parsed.r).toLocaleString("en-BD")}`,
          },
        },
      },

      scales: {
        r: {
          ticks: {
            color: textColor,

            backdropColor: "transparent",

            font: {
              size: 10,
            },
          },

          grid: {
            color: gridColor,
          },

          pointLabels: {
            color: textColor,

            font: {
              size: 11,
              weight: "600",
            },
          },
        },
      },
    }),
    [isDarkMode],
  );

  return (
    <div className="h-full hover:moving-border rounded-xl border bg-gradient-to-br from-white to-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      {fields.length === 0 || loading ? (
        <div className="flex h-[540px] items-center justify-center text-sm text-gray-400">
          {loading ? t("loading") : t("noData")}
        </div>
      ) : (
        <div className="flex h-[540px] items-center justify-center">
          <PolarArea
            key={`polar-${isDarkMode ? "dark" : "light"}`}
            data={data}
            options={options}
          />
        </div>
      )}
    </div>
  );
}
