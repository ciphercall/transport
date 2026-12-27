import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(ArcElement, Tooltip, Legend);

const JOB_COLORS = {
  open: "#f59e0b",
  completed: "#10b981",
  billed: "#3b82f6",
  in_progress: "#5f4544",
};
const REQ_COLORS = {
  pending: "#f59e0b",
  approved: "#3b82f6",
  valid: "#10b981",
  expired: "#ef4444",
};

const CHART_SIZE = 240; // single source of truth for both modes

function StatusDoughnut({ title, data = [], colorMap, isDarkMode, printMode, t }) {
  const dark = printMode ? false : isDarkMode;
  const textColor = printMode ? "#111827" : isDarkMode ? "#f3f4f6" : "#111827";
  const bgColor = dark ? "#1f2937" : "#ffffff";
  const border = dark ? "#374151" : "#e5e7eb";

  const filtered = data.filter((d) => d.count > 0);
  const total = data.reduce((s, d) => s + d.count, 0);

  const chartData = useMemo(
    () => ({
      labels: filtered.map(
        (d) => t(`statuses.${d.status}`, { defaultValue: d.status }),
      ),
      datasets: [
        {
          data: filtered.map((d) => d.count),
          backgroundColor: filtered.map((d) => colorMap[d.status] ?? "#6b7280"),
          borderColor: dark ? "#1f2937" : "#ffffff",
          borderWidth: 2,
        },
      ],
    }),
    [filtered, dark],
  );

  const options = useMemo(
    () => ({
      responsive: false, // always false — wrapper div controls size
      maintainAspectRatio: false,
      animation: printMode ? false : {},
      cutout: "62%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: textColor, padding: 8, font: { size: 10 } },
        },
        title: {
          display: true,
          text: title,
          color: textColor,
          font: { size: 13, weight: "600" },
          padding: { bottom: 6 },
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
    [dark, printMode, title, textColor, bgColor, border],
  );

  if (filtered.length === 0) {
    return (
      <div
        style={{
          width: CHART_SIZE,
          height: CHART_SIZE,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 12,
          color: "#9ca3af",
        }}
      >
        {t("noData")}
      </div>
    );
  }

  return (
    // Fixed wrapper — same size in both screen and print
    <div
      style={{
        position: "relative",
        width: CHART_SIZE,
        height: CHART_SIZE,
        flexShrink: 0,
      }}
    >
      <Doughnut
        key={`${title}-${dark}`}
        data={chartData}
        options={options}
        width={CHART_SIZE}
        height={CHART_SIZE}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: textColor }}>
          {total}
        </span>
        <span style={{ fontSize: 9, color: "#9ca3af" }}>{t("total")}</span>
      </div>
    </div>
  );
}

export default function MaintenanceStatusChart({
  jobStatus = [],
  reqStatus = [],
  loading,
  printMode = false,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "maintenanceDashboard" });
  const [isDarkMode] = useDarkMode();

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-gray-400">
        {t("loading")}
      </div>
    );
  }

  // Same layout for both screen and print — flex row, centred
  return (
    <div
      className={
        printMode
          ? undefined
          : "rounded-xl border bg-gradient-to-br from-white4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10"
      }
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <StatusDoughnut
        title={t("jobStatus")}
        data={jobStatus}
        colorMap={JOB_COLORS}
        isDarkMode={isDarkMode}
        printMode={printMode}
        t={t}
      />
      <StatusDoughnut
        title={t("requestStatus")}
        data={reqStatus}
        colorMap={REQ_COLORS}
        isDarkMode={isDarkMode}
        printMode={printMode}
        t={t}
      />
    </div>
  );
}
