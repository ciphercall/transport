import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const STATUS_COLORS = {
  active: "#10b981",
  inactive: "#ef4444",
  idle: "#f59e0b",
  workshop: "#6366f1",
};

export default function VehicleStatusPie({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const [isDarkMode] = useDarkMode();

  const textColor = isDarkMode ? "#f3f4f6" : "#111827";
  const bgColor = isDarkMode ? "#1f2937" : "#ffffff";
  const border = isDarkMode ? "#374151" : "#e5e7eb";

  const total = useMemo(() => data.reduce((s, d) => s + d.count, 0), [data]);

  const chartData = useMemo(
    () => ({
      labels: data.map(
        (d) => t(`statuses.${d.status}`, { defaultValue: d.status }),
      ),
      datasets: [
        {
          data: data.map((d) => d.count),
          backgroundColor: data.map(
            (d) => STATUS_COLORS[d.status] ?? "#6b7280",
          ),
          borderColor: isDarkMode ? "#1f2937" : "#ffffff",
          borderWidth: 3,
        },
      ],
    }),
    [data, isDarkMode],
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false, // 🔥 IMPORTANT FIX

      cutout: "65%",

      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: textColor,
            padding: 12,
            font: { size: 11 },
          },
        },

        title: {
          display: true,
          text: t("vehicleStatusDistribution"),
          color: textColor,
          font: { size: 14, weight: "600" },
          padding: { bottom: 10 },
        },

        tooltip: {
          titleColor: textColor,
          bodyColor: textColor,
          backgroundColor: bgColor,
          borderColor: border,
          borderWidth: 1,
        },
      },
    }),
    [isDarkMode],
  );

  return (
    <div className="h-[250px] hover:moving-border overflow-hidden rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      {data.length === 0 || loading ? (
        <div className="flex h-full items-center justify-center text-sm text-gray-400">
          {loading ? t("loading") : t("noData")}
        </div>
      ) : (
        <div className="flex h-full flex-col">
          {/* Chart wrapper */}
          <div className="relative min-h-0 flex-1">
            <Doughnut
              key={`status-${isDarkMode}`}
              data={chartData}
              options={options}
            />

            {/* Center label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                {total}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Total
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
